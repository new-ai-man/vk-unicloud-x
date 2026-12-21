// #ifdef H5
// 预渲染文档页的少量交互：复制代码、折叠长代码块、右侧目录高亮。
(function () {
  // 顶栏模式 / 主题切换：与 common/theme 使用同一组本地存储键和规则。
  var header = document.querySelector('.ssr-header');
  if (header) {
    var designId = header.getAttribute('data-design-id') || 'editorial-ink';
    var THEME_KEY = 'brand-theme:' + designId;
    var MODE_KEY = 'brand-mode:v2';
    var MODES = ['auto', 'light', 'dark'];
    var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-ssr-theme]'));
    var themeIds = themeButtons.map(function (button) {
      return button.getAttribute('data-ssr-theme');
    });
    var modeButton = header.querySelector('[data-ssr-mode]');
    var themeToggle = header.querySelector('[data-ssr-theme-toggle]');
    var themePanel = header.querySelector('[data-ssr-theme-panel]');

    var readValue = function (key) {
      try {
        var value = localStorage.getItem(key);
        if (!value) return '';
        try {
          var parsed = JSON.parse(value);
          value = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
        } catch (e) {}
        return String(value || '');
      } catch (e) {
        return '';
      }
    };
    var writeValue = function (key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
    };
    var applyTheme = function (id) {
      if (themeIds.indexOf(id) < 0) id = themeIds[0] || 'ink';
      var root = document.documentElement;
      themeIds.forEach(function (item) {
        root.classList.remove('theme-' + item);
      });
      root.classList.add('theme-' + id);
      themeButtons.forEach(function (button) {
        button.classList.toggle('is-active', button.getAttribute('data-ssr-theme') === id);
      });
      return id;
    };
    var applyMode = function (mode) {
      if (MODES.indexOf(mode) < 0) mode = 'auto';
      var hour = new Date().getHours();
      var dark = mode === 'dark' || (mode !== 'light' && (hour < 6 || hour >= 18));
      var root = document.documentElement;
      root.classList.remove('mode-light', 'mode-dark');
      root.classList.add('mode-' + (dark ? 'dark' : 'light'));
      if (modeButton) modeButton.setAttribute('data-mode', mode);
      return mode;
    };

    applyTheme(readValue(THEME_KEY));
    applyMode(readValue(MODE_KEY));

    if (modeButton) {
      modeButton.addEventListener('click', function () {
        var current = readValue(MODE_KEY) || 'auto';
        var next = MODES[(MODES.indexOf(current) + 1) % MODES.length];
        writeValue(MODE_KEY, next);
        applyMode(next);
      });
    }

    if (themeToggle && themePanel) {
      var setOpen = function (open) {
        themePanel.hidden = !open;
        themeToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      themeToggle.addEventListener('click', function (event) {
        event.stopPropagation();
        setOpen(themePanel.hidden);
      });
      themePanel.addEventListener('click', function (event) {
        event.stopPropagation();
      });
      themeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          var id = applyTheme(button.getAttribute('data-ssr-theme'));
          writeValue(THEME_KEY, id);
        });
      });
      document.addEventListener('click', function () {
        setOpen(false);
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') setOpen(false);
      });
    }
  }

  function copyText(text, button) {
    function done() {
      var original = button.getAttribute('data-label') || button.textContent;
      button.setAttribute('data-label', original);
      button.textContent = '已复制';
      setTimeout(function () {
        button.textContent = original;
      }, 1400);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        done();
      } catch (e) {}
    }
  }

  document.addEventListener('click', function (event) {
    var copyButton = event.target.closest ? event.target.closest('[data-copy-code]') : null;
    if (copyButton) {
      var block = copyButton.closest('.doc-code-block');
      if (!block) return;
      var lines = block.querySelectorAll('.doc-code-line');
      var text = Array.prototype.map
        .call(lines, function (line) {
          return line.textContent;
        })
        .join('\n');
      copyText(text, copyButton);
      return;
    }
    var toggleButton = event.target.closest ? event.target.closest('[data-code-toggle]') : null;
    if (toggleButton) {
      var codeBlock = toggleButton.closest('.doc-code-block');
      if (!codeBlock) return;
      var collapsed = codeBlock.classList.toggle('is-collapsed');
      toggleButton.textContent = collapsed
        ? toggleButton.getAttribute('data-expand') || toggleButton.textContent
        : toggleButton.getAttribute('data-collapse') || toggleButton.textContent;
    }
  });

  // 右侧目录随阅读位置高亮。
  try {
    var headings = Array.prototype.slice.call(document.querySelectorAll('.doc-article .doc-heading[id]'));
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.doc-toc-item a'));
    if (!headings.length || !tocLinks.length) return;
    var linkById = {};
    tocLinks.forEach(function (link) {
      var id = (link.getAttribute('href') || '').slice(1);
      if (id) linkById[id] = link;
    });
    var update = function () {
      var current = '';
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= 140) current = headings[i].id;
        else break;
      }
      tocLinks.forEach(function (link) {
        var item = link.parentElement;
        if (item) item.classList.remove('is-active');
      });
      if (current && linkById[current] && linkById[current].parentElement) {
        linkById[current].parentElement.classList.add('is-active');
      }
    };
    if ('IntersectionObserver' in window) {
      var ticking = false;
      window.addEventListener(
        'scroll',
        function () {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(function () {
            ticking = false;
            update();
          });
        },
        { passive: true },
      );
    }
    update();
  } catch (e) {}
})();
// #endif
