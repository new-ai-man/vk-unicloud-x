// #ifdef H5
// 预渲染文档页的少量交互：复制代码、折叠长代码块、右侧目录高亮。
(function () {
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
