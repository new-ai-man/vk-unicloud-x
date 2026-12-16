// 由 .agents/tools/project/build-showcase.mjs 生成，请勿手改。
export const DEMO_TYPES = [
  {
    "id": "component",
    "labelKey": "demo.type.component"
  },
  {
    "id": "block",
    "labelKey": "demo.type.block"
  },
  {
    "id": "template",
    "labelKey": "demo.type.template"
  }
];

const BLOCKS = [
  {
    "slug": "request-form",
    "category": "form",
    "title": {
      "zh-Hans": "请求调用",
      "zh-Hant": "請求呼叫",
      "en": "Request flow"
    },
    "description": {
      "zh-Hans": "点一次按钮，查看真实云函数返回。",
      "zh-Hant": "點一次按鈕，查看真實雲函數返回。",
      "en": "Trigger a real cloud function and inspect the response."
    },
    "demo": "pages-template/blocks/request/request",
    "components": [
      "uvx-input",
      "uvx-button",
      "vk.callFunction"
    ],
    "snippet": "vk.callFunction({\n  url: 'client/feedback.pub_list',\n  data: { limit: 5 },\n})",
    "type": "block"
  },
  {
    "slug": "feedback-form",
    "category": "form",
    "title": {
      "zh-Hans": "意见反馈",
      "zh-Hant": "意見反饋",
      "en": "Feedback form"
    },
    "description": {
      "zh-Hans": "提交反馈并立即刷新列表。",
      "zh-Hant": "提交反饋並立即刷新列表。",
      "en": "Submit feedback and refresh the list immediately."
    },
    "demo": "pages-template/blocks/feedback/feedback",
    "components": [
      "uvx-rate",
      "uvx-input",
      "uvx-button",
      "uvx-list"
    ],
    "snippet": "vk.callFunction({\n  url: 'client/feedback.pub_submit',\n  data: { nickname, content, rating },\n})",
    "type": "block"
  },
  {
    "slug": "star-rating",
    "category": "data",
    "title": {
      "zh-Hans": "星级评分",
      "zh-Hant": "星級評分",
      "en": "Star rating"
    },
    "description": {
      "zh-Hans": "支持 v-model 的评分组件示例。",
      "zh-Hant": "支持 v-model 的評分組件示例。",
      "en": "A reusable rating component with v-model."
    },
    "demo": "pages-template/blocks/star-rating/star-rating",
    "components": [
      "star-rating",
      "uvx-button",
      "uvx-switch"
    ],
    "snippet": "<star-rating v-model=\"score\" :max=\"5\" />",
    "type": "block"
  },
  {
    "slug": "design-system",
    "category": "layout",
    "title": {
      "zh-Hans": "设计系统",
      "zh-Hant": "設計系統",
      "en": "Design system"
    },
    "description": {
      "zh-Hans": "主题、明暗模式和 uvx 组件的组合演示。",
      "zh-Hant": "主題、明暗模式和 uvx 組件的組合演示。",
      "en": "Theme, light/dark mode and uvx components together."
    },
    "demo": "pages-template/blocks/design-system/design",
    "components": [
      "uvx-button",
      "uvx-switch",
      "uvx-input",
      "theme-switcher"
    ],
    "snippet": "<view :class=\"themeClass\">\n  <uvx-button type=\"primary\" text=\"保存\" />\n</view>",
    "type": "block"
  }
];

const TEMPLATES = [
  {
    "slug": "register",
    "category": "auth",
    "title": {
      "zh-Hans": "注册页面",
      "zh-Hant": "註冊頁面",
      "en": "Sign up page"
    },
    "description": {
      "zh-Hans": "手机号注册、验证码和密码强度。",
      "zh-Hant": "手機號註冊、驗證碼和密碼強度。",
      "en": "Phone registration, verification code and password strength."
    },
    "demo": "pages-template/templates/auth/register/register",
    "features": [
      {
        "zh-Hans": "手机号注册",
        "zh-Hant": "手機號註冊",
        "en": "Phone sign-up"
      },
      {
        "zh-Hans": "验证码",
        "zh-Hant": "驗證碼",
        "en": "Verification code"
      },
      {
        "zh-Hans": "密码强度",
        "zh-Hant": "密碼強度",
        "en": "Password strength"
      }
    ],
    "snippet": "uni.navigateTo({\n  url: '/pages-template/templates/auth/register/register',\n})",
    "type": "template"
  },
  {
    "slug": "login",
    "category": "auth",
    "title": {
      "zh-Hans": "登录页面",
      "zh-Hant": "登錄頁面",
      "en": "Sign in page"
    },
    "description": {
      "zh-Hans": "账号密码登录、第三方登录和协议确认。",
      "zh-Hant": "帳號密碼登錄、第三方登錄和協議確認。",
      "en": "Password, social login and agreement consent."
    },
    "demo": "pages-template/templates/auth/index/index",
    "features": [
      {
        "zh-Hans": "账号密码登录",
        "zh-Hant": "帳號密碼登錄",
        "en": "Password login"
      },
      {
        "zh-Hans": "第三方登录",
        "zh-Hant": "第三方登錄",
        "en": "Social login"
      },
      {
        "zh-Hans": "协议确认",
        "zh-Hant": "協議確認",
        "en": "Agreement consent"
      }
    ],
    "snippet": "uni.navigateTo({\n  url: '/pages-template/templates/auth/index/index',\n})",
    "type": "template"
  },
  {
    "slug": "edit-account",
    "category": "auth",
    "title": {
      "zh-Hans": "账号修改页面",
      "zh-Hant": "帳號修改頁面",
      "en": "Edit account page"
    },
    "description": {
      "zh-Hans": "登录后修改昵称、性别或登录密码；未登录时先引导登录，修改密码成功后退出并要求用新密码重新登录。",
      "zh-Hant": "登入後修改暱稱、性別或登入密碼；未登入時先引導登入，修改密碼成功後退出並要求用新密碼重新登入。",
      "en": "Update nickname, gender or password after sign-in; signed-out visitors are sent to sign in, and a password change signs out for a fresh login with the new password."
    },
    "demo": "pages-template/templates/account/editAccount",
    "preview": false,
    "features": [
      {
        "zh-Hans": "登录态校验与未登录引导",
        "zh-Hant": "登入態校驗與未登入引導",
        "en": "Session check and sign-in prompt"
      },
      {
        "zh-Hans": "修改昵称与性别",
        "zh-Hant": "修改暱稱與性別",
        "en": "Edit nickname and gender"
      },
      {
        "zh-Hans": "修改密码并重新登录",
        "zh-Hant": "修改密碼並重新登入",
        "en": "Change password and sign in again"
      }
    ],
    "sections": [
      {
        "title": {
          "zh-Hans": "页面与接口",
          "zh-Hant": "頁面與介面",
          "en": "Page and APIs"
        },
        "paragraphs": [
          {
            "zh-Hans": "打开页面时先检查本地登录态，并调用 user/kh/getMyUserInfo 读取当前账号；未登录时显示「请先登录」，点击后携带 uniIdRedirectUrl 跳到登录页，登录成功会自动回到本页。",
            "zh-Hant": "開啟頁面時先檢查本地登入態，並呼叫 user/kh/getMyUserInfo 讀取目前帳號；未登入時顯示「請先登入」，點擊後攜帶 uniIdRedirectUrl 跳到登入頁，登入成功會自動回到本頁。",
            "en": "Opening the page first checks the local session and calls user/kh/getMyUserInfo to load the current account. Signed-out visitors see a sign-in prompt; the login page receives uniIdRedirectUrl and returns here after a successful sign-in."
          },
          {
            "zh-Hans": "基本资料调用 user/kh/updateUser 保存昵称（不超过 20 个字符）和性别（0 保密 / 1 男 / 2 女），保存后重新拉取用户信息并刷新本地缓存。",
            "zh-Hant": "基本資料呼叫 user/kh/updateUser 儲存暱稱（不超過 20 個字元）和性別（0 保密 / 1 男 / 2 女），儲存後重新拉取使用者資訊並重新整理本機快取。",
            "en": "Profile changes call user/kh/updateUser to save a nickname (up to 20 characters) and gender (0 undisclosed, 1 male, 2 female), then refresh the user info and local cache."
          },
          {
            "zh-Hans": "修改密码需填写旧密码和两次新密码，前端校验后调用 user/kh/updatePwd；成功后清除本地 token，提示重新登录并跳转登录页。",
            "zh-Hant": "修改密碼需填寫舊密碼和兩次新密碼，前端校驗後呼叫 user/kh/updatePwd；成功後清除本機 token，提示重新登入並跳轉登入頁。",
            "en": "Changing the password requires the current password and two matching new passwords, validated before calling user/kh/updatePwd. On success the local token is cleared, then the user is asked to sign in again."
          }
        ]
      }
    ],
    "snippet": "vk.callFunction({\n  url: 'user/kh/updateUser',\n  data: { nickname: '新昵称', gender: 1 },\n})",
    "type": "template"
  },
  {
    "slug": "forget",
    "category": "auth",
    "title": {
      "zh-Hans": "找回密码页面",
      "zh-Hant": "找回密碼頁面",
      "en": "Reset password page"
    },
    "description": {
      "zh-Hans": "验证码校验后重置账号密码。",
      "zh-Hant": "驗證碼校驗後重置帳號密碼。",
      "en": "Verify the code and reset the account password."
    },
    "demo": "pages-template/templates/auth/forget/forget",
    "features": [
      {
        "zh-Hans": "手机号验证",
        "zh-Hant": "手機號驗證",
        "en": "Phone verification"
      },
      {
        "zh-Hans": "验证码",
        "zh-Hant": "驗證碼",
        "en": "Verification code"
      },
      {
        "zh-Hans": "重置密码",
        "zh-Hant": "重置密碼",
        "en": "Reset password"
      }
    ],
    "snippet": "uni.navigateTo({\n  url: '/pages-template/templates/auth/forget/forget',\n})",
    "type": "template"
  },
  {
    "slug": "close-account",
    "category": "auth",
    "title": {
      "zh-Hans": "账号注销页面",
      "zh-Hant": "帳號註銷頁面",
      "en": "Close account page"
    },
    "description": {
      "zh-Hans": "申请注销，并在确认期结束前恢复账号。",
      "zh-Hant": "申請註銷，並在確認期結束前恢復帳號。",
      "en": "Request deletion and restore the account before the deadline."
    },
    "demo": "pages-template/templates/account/closeAccount",
    "preview": false,
    "features": [
      {
        "zh-Hans": "注销申请",
        "zh-Hant": "註銷申請",
        "en": "Deletion request"
      },
      {
        "zh-Hans": "确认期",
        "zh-Hant": "確認期",
        "en": "Grace period"
      },
      {
        "zh-Hans": "恢复账号",
        "zh-Hant": "恢復帳號",
        "en": "Account restore"
      }
    ],
    "snippet": "uni.navigateTo({\n  url: '/pages-template/templates/account/closeAccount',\n})",
    "type": "template"
  },
  {
    "slug": "mail",
    "category": "more",
    "title": {
      "zh-Hans": "邮箱管理页面",
      "zh-Hant": "郵箱管理頁面",
      "en": "Mailbox management page"
    },
    "description": {
      "zh-Hans": "登录后管理多个邮箱账号：接入 QQ、163、腾讯企业邮、阿里企业邮或任意 IMAP/SMTP 邮箱，在收件箱里搜索、筛选和分页浏览邮件，并查看 AI 分类与摘要、按需翻译、起草回复。",
      "zh-Hant": "登入後管理多個郵箱帳號：接入 QQ、163、騰訊企業郵、阿里企業郵或任意 IMAP/SMTP 郵箱，在收件匣裡搜尋、篩選和分頁瀏覽郵件，並查看 AI 分類與摘要、按需翻譯、起草回覆。",
      "en": "Manage multiple mailboxes after sign-in: connect QQ, 163, Tencent Exmail, Alibaba Exmail or any IMAP/SMTP account, then search, filter and page through the inbox with AI categories, summaries, on-demand translation and reply drafts."
    },
    "demo": "pages/mail/index/index",
    "preview": false,
    "features": [
      {
        "zh-Hans": "多邮箱接入与连接测试",
        "zh-Hant": "多郵箱接入與連線測試",
        "en": "Multiple mailboxes and connection tests"
      },
      {
        "zh-Hans": "游标分页与历史邮件预取",
        "zh-Hant": "游標分頁與歷史郵件預取",
        "en": "Cursor paging and history prefetch"
      },
      {
        "zh-Hans": "AI 分类、摘要与需回复标记",
        "zh-Hant": "AI 分類、摘要與需回覆標記",
        "en": "AI categories, summaries and reply flags"
      },
      {
        "zh-Hans": "原文 / 译文 / 对照阅读",
        "zh-Hant": "原文 / 譯文 / 對照閱讀",
        "en": "Original, translated and aligned reading"
      },
      {
        "zh-Hans": "AI 起草回复与确认发送",
        "zh-Hant": "AI 起草回覆與確認傳送",
        "en": "AI reply drafts with confirmed sending"
      },
      {
        "zh-Hans": "按用户配置 AI 功能开关",
        "zh-Hant": "按使用者設定 AI 功能開關",
        "en": "Per-user AI feature switches"
      },
      {
        "zh-Hans": "已读、星标与归档管理",
        "zh-Hant": "已讀、星標與封存管理",
        "en": "Read, star and archive controls"
      },
      {
        "zh-Hans": "授权码加密存储",
        "zh-Hant": "授權碼加密儲存",
        "en": "Encrypted authorization codes"
      }
    ],
    "sections": [
      {
        "title": {
          "zh-Hans": "页面与使用流程",
          "zh-Hant": "頁面與使用流程",
          "en": "Pages and workflow"
        },
        "paragraphs": [
          {
            "zh-Hans": "设置 → 添加邮箱：填写邮箱地址和授权码，可先测试 IMAP/SMTP 连接再保存；支持 QQ、163、腾讯企业邮、阿里企业邮及自定义 IMAP/SMTP 配置。",
            "zh-Hant": "設定 → 新增郵箱：填寫郵箱地址和授權碼，可先測試 IMAP/SMTP 連線再儲存；支援 QQ、163、騰訊企業郵、阿里企業郵及自訂 IMAP/SMTP 設定。",
            "en": "Settings → Add mailbox: enter the address and authorization code, optionally test the IMAP/SMTP connection before saving. QQ, 163, Tencent Exmail, Alibaba Exmail and custom IMAP/SMTP servers are supported."
          },
          {
            "zh-Hans": "收件箱顶部可切换账号、按主题搜索，并按全部 / 未读 / 已读 / AI 分类筛选；右上角「同步」拉取新邮件。列表先读本地库，用 date + _id 游标分页；接近底部时静默预取更早历史，直到 history_done 才提示没有更多邮件。",
            "zh-Hant": "收件匣頂部可切換帳號、按主旨搜尋，並按全部 / 未讀 / 已讀 / AI 分類篩選；右上角「同步」拉取新郵件。列表先讀本地庫，用 date + _id 游標分頁；接近底部時靜默預取更早歷史，直到 history_done 才提示沒有更多郵件。",
            "en": "The inbox lets you switch accounts, search subjects and filter by all / unread / read / AI category; Sync at the top right pulls new mail. The list reads from the local database and pages with a date + _id cursor, silently prefetching older history near the bottom and showing the end state only after history_done."
          },
          {
            "zh-Hans": "详情页默认标已读，支持切换已读状态、星标、归档；AI 分析完成后展示分类、摘要、优先级和是否需要回复。AI 起草回复只生成草稿，需要你确认并点击发送才会真正发信。",
            "zh-Hant": "詳情頁預設標已讀，支援切換已讀狀態、星標、封存；AI 分析完成後顯示分類、摘要、優先級和是否需要回覆。AI 起草回覆只產生草稿，需要你確認並點擊傳送才會真正發信。",
            "en": "Opening a message marks it read by default, with controls to toggle read state, star or archive it. AI analysis shows category, summary, priority and whether a reply is needed. AI drafts only prepare text; mail is sent only after you confirm and press send."
          }
        ]
      },
      {
        "title": {
          "zh-Hans": "AI 能力与开关",
          "zh-Hant": "AI 能力與開關",
          "en": "AI features and switches"
        },
        "paragraphs": [
          {
            "zh-Hans": "AI 功能开关按用户保存在 vk-mail-setting，与具体邮箱账号无关：AI 分析、AI 摘要、AI 翻译、AI 起草回复默认开启，自动整理默认关闭。关闭后对应入口隐藏或接口直接拒绝，已入库的分析结果保留。",
            "zh-Hant": "AI 功能開關按使用者儲存在 vk-mail-setting，與具體郵箱帳號無關：AI 分析、AI 摘要、AI 翻譯、AI 起草回覆預設開啟，自動整理預設關閉。關閉後對應入口隱藏或介面直接拒絕，已入庫的分析結果保留。",
            "en": "AI switches are stored per user in vk-mail-setting, independent of each mailbox: analysis, summary, translation and reply drafts are on by default, while auto-organize is off by default. Turning a feature off hides its entry or rejects the API call, while existing analysis results stay in the database."
          },
          {
            "zh-Hans": "翻译走 ai-gateway 的 chat 别名，只翻纯文本正文并缓存到 message.translation，再次打开直接读缓存；详情页提供原文 / 译文 / 对照三态。单封默认上限 6000 字符、40 段，超出部分会提示已截断。",
            "zh-Hant": "翻譯走 ai-gateway 的 chat 別名，只翻純文字正文並快取到 message.translation，再次開啟直接讀快取；詳情頁提供原文 / 譯文 / 對照三態。單封預設上限 6000 字元、40 段，超出部分會提示已截斷。",
            "en": "Translation uses the ai-gateway chat alias, translates plain-text bodies only and caches into message.translation so reopening reads the cache. The detail view switches between original, translated and aligned modes. Each message is limited to 6,000 characters and 40 paragraphs by default, with a truncation notice."
          },
          {
            "zh-Hans": "自动整理在分析置信度达到 0.7 时按建议星标或归档；需要回复或建议星标的邮件不会被归档。手工规则的表和接口仍保留，但设置页不再暴露，后续用于自然语言生成规则。",
            "zh-Hant": "自動整理在分析置信度達到 0.7 時按建議星標或封存；需要回覆或建議星標的郵件不會被封存。手工規則的表和介面仍保留，但設定頁不再暴露，後續用於自然語言產生規則。",
            "en": "Auto-organize stars or archives a message when analysis confidence reaches 0.7; messages that need a reply or are suggested for starring are never archived. Manual rule tables and APIs remain but are no longer exposed in settings, reserved for future natural-language rule generation."
          }
        ]
      },
      {
        "title": {
          "zh-Hans": "云端接口与配置",
          "zh-Hant": "雲端介面與設定",
          "en": "Cloud APIs and setup"
        },
        "paragraphs": [
          {
            "zh-Hans": "所有接口都在 router 云函数的 mail/kh/* 下，需登录调用：accountList / accountSave / accountTest 管理账号，syncNow 与 syncHistory 收信，messageList / messageDetail / messageTranslate / messageDraft / messageSend 驱动阅读与回复，settingGet / settingSave 保存 AI 开关。授权码加密保存在云端，列表与详情不会返回给前端。",
            "zh-Hant": "所有介面都在 router 雲函式的 mail/kh/* 下，需登入呼叫：accountList / accountSave / accountTest 管理帳號，syncNow 與 syncHistory 收信，messageList / messageDetail / messageTranslate / messageDraft / messageSend 驅動閱讀與回覆，settingGet / settingSave 儲存 AI 開關。授權碼加密儲存在雲端，列表與詳情不會回傳給前端。",
            "en": "All endpoints live under mail/kh/* in the router cloud function and require sign-in: accountList / accountSave / accountTest manage accounts, syncNow and syncHistory fetch mail, messageList / messageDetail / messageTranslate / messageDraft / messageSend power reading and replies, and settingGet / settingSave persist AI switches. Authorization codes are encrypted on the server and never returned to the client."
          },
          {
            "zh-Hans": "定时任务：mailSync 每 5 分钟拉取新邮件，mailAnalyze 每 2 分钟处理待分析队列，mailCleanup 每天 04:00 清理过期附件缓存。云端联调前需上传 uni-config-center 的 mail/config.json（cryptoKey）、router 云函数和 vk-mail-setting 等最新 schema。",
            "zh-Hant": "定時任務：mailSync 每 5 分鐘拉取新郵件，mailAnalyze 每 2 分鐘處理待分析佇列，mailCleanup 每天 04:00 清理過期附件快取。雲端聯調前需上傳 uni-config-center 的 mail/config.json（cryptoKey）、router 雲函式和 vk-mail-setting 等最新 schema。",
            "en": "Scheduled jobs: mailSync pulls new mail every 5 minutes, mailAnalyze processes the pending analysis queue every 2 minutes, and mailCleanup clears expired attachment caches daily at 04:00. Before cloud testing, upload mail/config.json (cryptoKey) to uni-config-center, the router function and schemas such as vk-mail-setting."
          }
        ]
      }
    ],
    "snippet": "vk.callFunction({\n  url: 'mail/kh/messageList',\n  data: { account_id: '账号ID', pageSize: 20 },\n})",
    "type": "template"
  },
  {
    "slug": "ssr-probe",
    "category": "more",
    "title": {
      "zh-Hans": "付费查看内容页面",
      "zh-Hant": "付費查看內容頁面",
      "en": "Paid content viewer page"
    },
    "description": {
      "zh-Hans": "静态托管页面不包含付费正文；登录后由 router 云函数按内容配置的免费试读比例与当前用户权益，返回试读、全文或锁定状态，再通过禁用脚本的 sandbox iframe 隔离展示。未解锁时显示试读进度和方案；演示页不接支付。",
      "zh-Hant": "靜態託管頁面不包含付費正文；登入後由 router 雲函式按內容設定的免費試讀比例與目前使用者權益，回傳試讀、全文或鎖定狀態，再透過停用指令碼的 sandbox iframe 隔離展示。未解鎖時顯示試讀進度和方案；示範頁不接支付。",
      "en": "A static page contains no paid body text. After sign-in, the router cloud function returns preview, full or locked content based on the configured free-preview ratio and the user's entitlement, then renders it inside a script-disabled sandbox iframe. Locked views show preview progress and plans; the demo does not connect to payments."
    },
    "demo": "pages/ssr-probe/ssr-probe",
    "preview": false,
    "features": [
      {
        "zh-Hans": "静态外壳与云端正文分离",
        "zh-Hant": "靜態外殼與雲端正文分離",
        "en": "Static shell, server-held body"
      },
      {
        "zh-Hans": "登录后云端鉴权与按比例试读",
        "zh-Hant": "登入後雲端鑑權與按比例試讀",
        "en": "Server auth and ratio-based preview"
      },
      {
        "zh-Hans": "试读 / 全文 / 锁定三态",
        "zh-Hant": "試讀 / 全文 / 鎖定三態",
        "en": "Preview, full and locked states"
      },
      {
        "zh-Hans": "sandbox srcdoc 隔离与 CSP",
        "zh-Hant": "sandbox srcdoc 隔離與 CSP",
        "en": "Sandbox srcdoc isolation with CSP"
      },
      {
        "zh-Hans": "用户掩码水印与生成时间",
        "zh-Hant": "使用者遮罩浮水印與產生時間",
        "en": "Masked user watermark and timestamp"
      },
      {
        "zh-Hans": "单篇 / 会员方案配置",
        "zh-Hant": "單篇 / 會員方案設定",
        "en": "Single and membership offers"
      },
      {
        "zh-Hans": "演示测试账号一键登录",
        "zh-Hant": "示範測試帳號一鍵登入",
        "en": "One-tap demo test account"
      },
      {
        "zh-Hans": "正文无公开访问地址",
        "zh-Hant": "正文無公開存取位址",
        "en": "No public URL for body text"
      }
    ],
    "sections": [
      {
        "title": {
          "zh-Hans": "演示页使用流程",
          "zh-Hant": "示範頁使用流程",
          "en": "Demo flow"
        },
        "paragraphs": [
          {
            "zh-Hans": "未登录时页面显示登录引导；演示页在登录页提供测试账号一键登录入口（ssr/pub/demoLogin），仅用于本地和演示环境，正式项目应删除该接口或限制为测试环境访问。",
            "zh-Hant": "未登入時頁面顯示登入引導；示範頁在登入頁提供測試帳號一鍵登入入口（ssr/pub/demoLogin），僅用於本地和示範環境，正式專案應刪除該介面或限制為測試環境存取。",
            "en": "Signed-out visitors see a login prompt. The demo adds a one-tap test-account login on the login page via ssr/pub/demoLogin; it is only for local and demo use, and production projects should remove it or restrict it to test environments."
          },
          {
            "zh-Hans": "登录后调用 ssr/kh/content，传入 contentId=ssr-probe-paid。云函数返回 access（preview / full / locked）、html、meta（免费比例、已读字符、总字符、已读百分比、剩余百分比）和 paywall 方案配置；当前演示内容 freeRatio=30，未解锁时只下发试读正文，超出部分不离开服务端。",
            "zh-Hant": "登入後呼叫 ssr/kh/content，傳入 contentId=ssr-probe-paid。雲函式回傳 access（preview / full / locked）、html、meta（免費比例、已讀字元、總字元、已讀百分比、剩餘百分比）和 paywall 方案設定；目前示範內容 freeRatio=30，未解鎖時只下發試讀正文，超出部分不離開伺服器。",
            "en": "After sign-in the page calls ssr/kh/content with contentId=ssr-probe-paid. The function returns access (preview / full / locked), html, meta (free ratio, read characters, total characters, read and remaining percentages) and paywall offers. The demo uses freeRatio=30; while locked, only the preview text is sent and the rest stays on the server."
          },
          {
            "zh-Hans": "前端只负责把返回的 HTML 注入 sandbox iframe 的 srcdoc，不自行截断或拼接正文。试读正文底部有渐隐，下面显示已读比例与方案；点击方案会弹出「暂未接入支付」说明，不创建订单；「重新获取」会再次请求云端。",
            "zh-Hant": "前端只負責把回傳的 HTML 注入 sandbox iframe 的 srcdoc，不自行截斷或拼接正文。試讀正文底部有漸隱，下面顯示已讀比例與方案；點擊方案會彈出「暫未接入支付」說明，不建立訂單；「重新取得」會再次請求雲端。",
            "en": "The frontend only injects the returned HTML into a sandbox iframe's srcdoc and never slices or assembles body text itself. Preview text fades out near the bottom, followed by progress and offers; choosing an offer shows a not-yet-connected-to-payments notice without creating an order, and Refresh re-requests the cloud function."
          }
        ]
      },
      {
        "title": {
          "zh-Hans": "服务端切分与权益判定",
          "zh-Hant": "伺服器切分與權益判定",
          "en": "Server-side splitting and entitlement"
        },
        "paragraphs": [
          {
            "zh-Hans": "内容目录与方案都在 service/ssr/util/content.js：freeRatio 为 0–100 的免费试读比例，paragraphs 为正文段落，includedInPlans 声明哪些会员方案可读全文，paywall.offers 配置单篇（kind=single）和会员（kind=plan + planId）方案。",
            "zh-Hant": "內容目錄與方案都在 service/ssr/util/content.js：freeRatio 為 0–100 的免費試讀比例，paragraphs 為正文段落，includedInPlans 宣告哪些會員方案可讀全文，paywall.offers 設定單篇（kind=single）和會員（kind=plan + planId）方案。",
            "en": "Content and offers are defined in service/ssr/util/content.js: freeRatio is the 0–100 preview ratio, paragraphs holds the body, includedInPlans lists which membership plans unlock full text, and paywall.offers configures single purchases (kind=single) and plans (kind=plan + planId)."
          },
          {
            "zh-Hans": "splitPreview 按正文字符总数和免费比例计算预算，跨段落在边界截断并补省略号。getContentView 判定：免费比例 ≥ 100，或 loadReaderEntitlement 返回的 contentIds 含当前内容，或 planIds 命中 includedInPlans 时返回 full；否则有试读段落返回 preview，没有则返回 locked。",
            "zh-Hant": "splitPreview 按正文總字元數和免費比例計算預算，跨段落在邊界截斷並補省略號。getContentView 判定：免費比例 ≥ 100，或 loadReaderEntitlement 回傳的 contentIds 含目前內容，或 planIds 命中 includedInPlans 時回傳 full；否則有試讀段落回傳 preview，沒有則回傳 locked。",
            "en": "splitPreview computes a character budget from the total length and free ratio, truncating across paragraphs with an ellipsis. getContentView returns full when the free ratio is at least 100, when contentIds from loadReaderEntitlement contains the content, or when planIds matches includedInPlans; otherwise it returns preview if any text remains, and locked if none does."
          },
          {
            "zh-Hans": "当前 loadReaderEntitlement 恒返回空权益，仅作演示；接入真实支付时替换为查询服务端已支付、未退款且未过期的订单和会员记录。权益判断必须在服务端完成，不能信任前端传来的已购买标记。",
            "zh-Hant": "目前 loadReaderEntitlement 固定回傳空權益，僅作示範；接入真實支付時替換為查詢伺服器已支付、未退款且未過期的訂單和會員紀錄。權益判斷必須在伺服器完成，不能信任前端傳來的已購買標記。",
            "en": "loadReaderEntitlement currently returns empty entitlements for the demo. For real payments, replace it with a server-side lookup of paid, unrefunded and unexpired orders and memberships. Entitlement must always be checked on the server; never trust a purchased flag sent by the client."
          }
        ]
      },
      {
        "title": {
          "zh-Hans": "安全边界与组件接入",
          "zh-Hant": "安全邊界與元件接入",
          "en": "Security boundary and component setup"
        },
        "paragraphs": [
          {
            "zh-Hans": "返回的 HTML 带有 default-src 'none' 的 CSP（只允许内联样式），通过 sandbox iframe 的 srcdoc 注入；正文不进入静态托管包，也没有公开 URL，地址栏和服务器 URL 日志里不会出现正文地址。试读版和全文都会附带掩码用户 ID 与生成时间的说明，全文提示请勿转发。",
            "zh-Hant": "回傳的 HTML 帶有 default-src 'none' 的 CSP（只允許內聯樣式），透過 sandbox iframe 的 srcdoc 注入；正文不進入靜態託管包，也沒有公開 URL，網址列和伺服器 URL 日誌裡不會出現正文位址。試讀版和全文都會附帶遮罩使用者 ID 與產生時間的說明，全文提示請勿轉發。",
            "en": "Returned HTML carries a default-src 'none' CSP with inline styles allowed and is injected through a sandbox iframe's srcdoc. Body text never enters the static bundle and has no public URL, so its address never appears in the address bar or server URL logs. Both preview and full HTML include a masked user ID and generation time; full text asks the reader not to forward it."
          },
          {
            "zh-Hans": "组件入口为 components/paid-content-reader/paid-content-reader.uvue，演示页使用 content-id=\"ssr-probe-paid\"、login-redirect 和 sync-key：页面每次重新显示时递增 sync-key，从登录页返回后自动重新拉取登录态和权益。",
            "zh-Hant": "元件入口為 components/paid-content-reader/paid-content-reader.uvue，示範頁使用 content-id=\"ssr-probe-paid\"、login-redirect 和 sync-key：頁面每次重新顯示時遞增 sync-key，從登入頁返回後自動重新拉取登入態和權益。",
            "en": "The component lives at components/paid-content-reader/paid-content-reader.uvue. The demo passes content-id=\"ssr-probe-paid\", login-redirect and sync-key; the page increments sync-key whenever it becomes visible again so returning from login reloads session and entitlement."
          },
          {
            "zh-Hans": "这套机制能阻止未登录或未解锁用户直接拿到全文，但无法阻止已解锁用户复制、截图或打印；需要进一步提高泄露成本时，可在服务端增加按用户水印、访问频率限制和访问日志审计。",
            "zh-Hant": "這套機制能阻止未登入或未解鎖使用者直接拿到全文，但無法阻止已解鎖使用者複製、截圖或列印；需要進一步提高洩露成本時，可在伺服器增加按使用者浮水印、存取頻率限制和存取日誌稽核。",
            "en": "This mechanism prevents signed-out or unlocked-out users from receiving full text directly, but it cannot stop an unlocked user from copying, screenshotting or printing. To raise the cost of leaking, add per-user watermarks, rate limits and access-log auditing on the server."
          }
        ]
      }
    ],
    "snippet": "vk.callFunction({\n  url: 'ssr/kh/content',\n  data: { contentId: 'ssr-probe-paid' },\n  success: (res) => {\n    // res.access: 'preview' | 'full' | 'locked'\n    // res.html 仅包含当前用户有权查看的部分\n  },\n})",
    "type": "template"
  }
];

const COMPONENTS = [
  {
    "slug": "action-sheet",
    "category": "navigation",
    "demo": "pages-template/components/navigation/action-sheet/action-sheet",
    "order": 0,
    "title": {
      "zh-Hans": "ActionSheet 上拉菜单",
      "zh-Hant": "ActionSheet 上拉菜單",
      "en": "ActionSheet"
    },
    "description": {
      "zh-Hans": "uvx-action-sheet 从页面底部弹出操作菜单，支持标题、描述、加载与禁用状态、自定义内容、取消区域和微信开放能力。",
      "zh-Hant": "uvx-action-sheet 從頁面底部彈出操作菜單，支持標題、描述、加載與禁用狀態、自定義內容、取消區域和微信開放能力。",
      "en": "ActionSheet is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "album",
    "category": "layout",
    "demo": "pages-template/components/layout/album/album",
    "order": 1,
    "title": {
      "zh-Hans": "Album 相册",
      "zh-Hant": "Album 相冊",
      "en": "Album"
    },
    "description": {
      "zh-Hans": "uvx-album 以单图或网格形式展示图片，支持字符串和对象数据、完整图片预览、超量提示及宽度回调。",
      "zh-Hant": "uvx-album 以單圖或網格形式展示圖片，支持字符串和對象數據、完整圖片預覽、超量提示及寬度回調。",
      "en": "Album is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "alert",
    "category": "feedback",
    "demo": "pages-template/components/feedback/alert/alert",
    "order": 2,
    "title": {
      "zh-Hans": "Alert 警告提示",
      "zh-Hant": "Alert 警告提示",
      "en": "Alert"
    },
    "description": {
      "zh-Hans": "uvx-alert 用于在页面内容中展示需要关注的信息，支持五种语义主题、深浅色调、状态图标和关闭操作。",
      "zh-Hant": "uvx-alert 用於在頁面內容中展示需要關注的信息，支持五種語義主題、深淺色調、狀態圖標和關閉操作。",
      "en": "Alert is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "avatar",
    "category": "data",
    "demo": "pages-template/components/data/avatar/avatar",
    "order": 3,
    "title": {
      "zh-Hans": "Avatar 头像",
      "zh-Hant": "Avatar 頭像",
      "en": "Avatar"
    },
    "description": {
      "zh-Hans": "uvx-avatar 展示图片、文字、图标或小程序开放头像；uvx-avatar-group 以重叠方式展示一组头像和超量提示。",
      "zh-Hant": "uvx-avatar 展示圖片、文字、圖標或小程序開放頭像；uvx-avatar-group 以重疊方式展示一組頭像和超量提示。",
      "en": "Avatar is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "backtop",
    "category": "navigation",
    "demo": "pages-template/components/navigation/backtop/backtop",
    "order": 4,
    "title": {
      "zh-Hans": "BackTop 返回顶部",
      "zh-Hant": "BackTop 返回頂部",
      "en": "BackTop"
    },
    "description": {
      "zh-Hans": "uvx-back-top 在滚动超过阈值时提供返回顶部操作。",
      "zh-Hant": "uvx-back-top 在滾動超過閾值時提供返回頂部操作。",
      "en": "BackTop is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "badge",
    "category": "data",
    "demo": "pages-template/components/data/badge/badge",
    "order": 5,
    "title": {
      "zh-Hans": "Badge 徽标数",
      "zh-Hant": "Badge 徽標數",
      "en": "Badge"
    },
    "description": {
      "zh-Hans": "uvx-badge 用于展示未读数量、状态圆点或简短状态，支持数字超限格式、主题、反色和绝对定位。",
      "zh-Hant": "uvx-badge 用於展示未讀數量、狀態圓點或簡短狀態，支持數字超限格式、主題、反色和絕對定位。",
      "en": "Badge is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "barcode",
    "category": "data",
    "demo": "pages-template/components/data/barcode/barcode",
    "order": 6,
    "title": {
      "zh-Hans": "Barcode 条形码",
      "zh-Hant": "Barcode 條形碼",
      "en": "Barcode"
    },
    "description": {
      "zh-Hans": "uvx-barcode 根据文本内容生成 CODE128 或 GS1-128 条形码，支持自动选择编码集合、自定义文字与颜色、导出临时图片及保存到相册。",
      "zh-Hant": "uvx-barcode 根據文本內容生成 CODE128 或 GS1-128 條形碼，支持自動選擇編碼集合、自定義文字與顏色、導出臨時圖片及保存到相冊。",
      "en": "Barcode is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "button",
    "category": "basic",
    "demo": "pages-template/components/basic/button/button",
    "order": 7,
    "title": {
      "zh-Hans": "Button 按钮",
      "zh-Hant": "Button 按鈕",
      "en": "Button"
    },
    "description": {
      "zh-Hans": "uvx-button 提供主题、尺寸、形状、加载、禁用、图标、自定义颜色和平台开放能力。",
      "zh-Hant": "uvx-button 提供主題、尺寸、形狀、加載、禁用、圖標、自定義顏色和平臺開放能力。",
      "en": "Button is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "calendar",
    "category": "form",
    "demo": "pages-template/components/form/calendar/calendar",
    "order": 8,
    "title": {
      "zh-Hans": "Calendar 日历",
      "zh-Hant": "Calendar 日曆",
      "en": "Calendar"
    },
    "description": {
      "zh-Hans": "uvx-calendar 用于查看和选择日期，支持左右滑动切换月份、单选、多选、日期范围、日期限制、打点、农历、插入模式和底部弹窗模式。",
      "zh-Hant": "uvx-calendar 用於查看和選擇日期，支持左右滑動切換月份、單選、多選、日期範圍、日期限制、打點、農曆、插入模式和底部彈窗模式。",
      "en": "Calendar is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "cell",
    "category": "layout",
    "demo": "pages-template/components/layout/cell/cell",
    "order": 9,
    "title": {
      "zh-Hans": "Cell 单元格",
      "zh-Hant": "Cell 單元格",
      "en": "Cell"
    },
    "description": {
      "zh-Hans": "uvx-cell 提供列表行布局，支持标题、描述、图标、右侧值、跳转和点击；uvx-cell-group 用于组织多个单元格并显示分组标题。",
      "zh-Hant": "uvx-cell 提供列表行佈局，支持標題、描述、圖標、右側值、跳轉和點擊；uvx-cell-group 用於組織多個單元格並顯示分組標題。",
      "en": "Cell is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "checkbox",
    "category": "form",
    "demo": "pages-template/components/form/checkbox/checkbox",
    "order": 10,
    "title": {
      "zh-Hans": "Checkbox 复选框",
      "zh-Hant": "Checkbox 複選框",
      "en": "Checkbox"
    },
    "description": {
      "zh-Hans": "uvx-checkbox 复选框，配合 uvx-checkbox-group 管理多选值，支持圆、方、卡片三种形状、禁用、自定义颜色、图标位置与插槽自定义。",
      "zh-Hant": "uvx-checkbox 複選框，配合 uvx-checkbox-group 管理多選值，支持圓、方、卡片三種形狀、禁用、自定義顏色、圖標位置與插槽自定義。",
      "en": "Checkbox is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "code-input",
    "category": "form",
    "demo": "pages-template/components/form/code-input/code-input",
    "order": 11,
    "title": {
      "zh-Hans": "CodeInput 验证码输入",
      "zh-Hant": "CodeInput 驗證碼輸入",
      "en": "CodeInput"
    },
    "description": {
      "zh-Hans": "uvx-code-input 用于短信验证码等定长数字输入，支持方框、横线、圆点、原生键盘和外部自定义键盘。",
      "zh-Hant": "uvx-code-input 用於短信驗證碼等定長數字輸入，支持方框、橫線、圓點、原生鍵盤和外部自定義鍵盤。",
      "en": "CodeInput is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "code",
    "category": "form",
    "demo": "pages-template/components/form/code/code",
    "order": 12,
    "title": {
      "zh-Hans": "Code 验证码倒计时",
      "zh-Hant": "Code 驗證碼倒計時",
      "en": "Code"
    },
    "description": {
      "zh-Hans": "uvx-code 提供验证码倒计时状态、提示文本、页面离开后继续计时和实例控制；组件自身不渲染可见文字。",
      "zh-Hant": "uvx-code 提供驗證碼倒計時狀態、提示文本、頁面離開後繼續計時和實例控制；組件自身不渲染可見文字。",
      "en": "Code is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "collapse",
    "category": "layout",
    "demo": "pages-template/components/layout/collapse/collapse",
    "order": 13,
    "title": {
      "zh-Hans": "Collapse 折叠面板",
      "zh-Hant": "Collapse 摺疊面板",
      "en": "Collapse"
    },
    "description": {
      "zh-Hans": "uvx-collapse 与 uvx-collapse-item 配合实现展开/收起列表，支持手风琴模式和状态事件。",
      "zh-Hant": "uvx-collapse 與 uvx-collapse-item 配合實現展開/收起列表，支持手風琴模式和狀態事件。",
      "en": "Collapse is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "color",
    "category": "basic",
    "demo": "pages-template/components/basic/color/color",
    "order": 14,
    "title": {
      "zh-Hans": "Color 色彩",
      "zh-Hant": "Color 色彩",
      "en": "Color"
    },
    "description": {
      "zh-Hans": "uvx-ui 色板由品牌色（功能色）、文本语义色、表面背景色与边框/禁用色组成，全部以 CSS 变量（--uvx-*）形式提供，内置亮色、暗色两套取值。组件与自定义样式均通过变量取色，可自动跟随明暗主题切换。",
      "zh-Hant": "uvx-ui 色板由品牌色（功能色）、文本語義色、表面背景色與邊框/禁用色組成，全部以 CSS 變量（--uvx-*）形式提供，內置亮色、暗色兩套取值。組件與自定義樣式均通過變量取色，可自動跟隨明暗主題切換。",
      "en": "Color is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "count-down",
    "category": "data",
    "demo": "pages-template/components/data/count-down/count-down",
    "order": 15,
    "title": {
      "zh-Hans": "CountDown 倒计时",
      "zh-Hant": "CountDown 倒計時",
      "en": "CountDown"
    },
    "description": {
      "zh-Hans": "uvx-count-down 根据给定时长展示剩余时间，支持自定义格式、毫秒刷新、插槽和实例控制。",
      "zh-Hant": "uvx-count-down 根據給定時長展示剩餘時間，支持自定義格式、毫秒刷新、插槽和實例控制。",
      "en": "CountDown is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "count-to",
    "category": "data",
    "demo": "pages-template/components/data/count-to/count-to",
    "order": 16,
    "title": {
      "zh-Hans": "CountTo 数字滚动",
      "zh-Hant": "CountTo 數字滾動",
      "en": "CountTo"
    },
    "description": {
      "zh-Hans": "uvx-count-to 将数字从起始值滚动到目标值，支持正向、倒计数、缓动、小数、千分位和实例控制。",
      "zh-Hant": "uvx-count-to 將數字從起始值滾動到目標值，支持正向、倒計數、緩動、小數、千分位和實例控制。",
      "en": "CountTo is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "datetime-picker",
    "category": "form",
    "demo": "pages-template/components/form/datetime-picker/datetime-picker",
    "order": 17,
    "title": {
      "zh-Hans": "DatetimePicker 时间选择器",
      "zh-Hant": "DatetimePicker 時間選擇器",
      "en": "DatetimePicker"
    },
    "description": {
      "zh-Hans": "uvx-datetime-picker 基于 uvx-picker 提供日期、时间、年月、日期时间和年份选择，支持范围、过滤和格式化。",
      "zh-Hant": "uvx-datetime-picker 基於 uvx-picker 提供日期、時間、年月、日期時間和年份選擇，支持範圍、過濾和格式化。",
      "en": "DatetimePicker is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "divider",
    "category": "other",
    "demo": "pages-template/components/other/divider/divider",
    "order": 18,
    "title": {
      "zh-Hans": "Divider 分割线",
      "zh-Hant": "Divider 分割線",
      "en": "Divider"
    },
    "description": {
      "zh-Hans": "uvx-divider 展示横向分割线，支持虚线、细线、圆点、文字位置和点击事件。",
      "zh-Hant": "uvx-divider 展示橫向分割線，支持虛線、細線、圓點、文字位置和點擊事件。",
      "en": "Divider is a utility component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "drop-down",
    "category": "form",
    "demo": "pages-template/components/form/drop-down/drop-down",
    "order": 19,
    "title": {
      "zh-Hans": "DropDown 下拉筛选",
      "zh-Hant": "DropDown 下拉篩選",
      "en": "DropDown"
    },
    "description": {
      "zh-Hans": "uvx-drop-down 用于页面顶部或列表顶部的条件筛选，由菜单容器、菜单项和筛选弹层三个组件配合完成。",
      "zh-Hant": "uvx-drop-down 用於頁面頂部或列表頂部的條件篩選，由菜單容器、菜單項和篩選彈層三個組件配合完成。",
      "en": "DropDown is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "empty",
    "category": "data",
    "demo": "pages-template/components/data/empty/empty",
    "order": 20,
    "title": {
      "zh-Hans": "Empty 内容为空",
      "zh-Hant": "Empty 內容為空",
      "en": "Empty"
    },
    "description": {
      "zh-Hans": "uvx-empty 用于数据为空时展示预置图标、国际化提示文字和可选操作内容。",
      "zh-Hant": "uvx-empty 用於數據為空時展示預置圖標、國際化提示文字和可選操作內容。",
      "en": "Empty is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "float-drawer",
    "category": "layout",
    "demo": "pages-template/components/layout/float-drawer/float-drawer",
    "order": 21,
    "title": {
      "zh-Hans": "FloatDrawer 浮动面板",
      "zh-Hant": "FloatDrawer 浮動面板",
      "en": "FloatDrawer"
    },
    "description": {
      "zh-Hans": "uvx-float-drawer 提供可拖拽高度的浮动抽屉，支持阻尼、惯性、最小/最大高度和位置事件。高度相关属性单位为 vh，手柄高度和圆角单位为 px。",
      "zh-Hant": "uvx-float-drawer 提供可拖拽高度的浮動抽屜，支持阻尼、慣性、最小/最大高度和位置事件。高度相關屬性單位為 vh，手柄高度和圓角單位為 px。",
      "en": "FloatDrawer is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "form",
    "category": "form",
    "demo": "pages-template/components/form/form/form",
    "order": 22,
    "title": {
      "zh-Hans": "Form 表单",
      "zh-Hant": "Form 表單",
      "en": "Form"
    },
    "description": {
      "zh-Hans": "uvx-form 配合 uvx-form-item 管理字段布局、同步规则校验、错误展示、指定字段校验和初始值重置。组件直接校验绑定的业务模型，不依赖原生 form 的提交机制。",
      "zh-Hant": "uvx-form 配合 uvx-form-item 管理字段佈局、同步規則校驗、錯誤展示、指定字段校驗和初始值重置。組件直接校驗綁定的業務模型，不依賴原生 form 的提交機制。",
      "en": "Form is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "gap",
    "category": "other",
    "demo": "pages-template/components/other/gap/gap",
    "order": 23,
    "title": {
      "zh-Hans": "Gap 间隔槽",
      "zh-Hant": "Gap 間隔槽",
      "en": "Gap"
    },
    "description": {
      "zh-Hans": "uvx-gap 用于在内容之间插入固定高度的间隔区域。",
      "zh-Hant": "uvx-gap 用於在內容之間插入固定高度的間隔區域。",
      "en": "Gap is a utility component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "grid",
    "category": "layout",
    "demo": "pages-template/components/layout/grid/grid",
    "order": 24,
    "title": {
      "zh-Hans": "Grid 宫格布局",
      "zh-Hant": "Grid 宮格佈局",
      "en": "Grid"
    },
    "description": {
      "zh-Hans": "uvx-grid 与 uvx-grid-item 组合成固定列数的宫格布局。",
      "zh-Hant": "uvx-grid 與 uvx-grid-item 組合成固定列數的宮格佈局。",
      "en": "Grid is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "icon",
    "category": "basic",
    "demo": "pages-template/components/basic/icon/icon",
    "order": 25,
    "title": {
      "zh-Hans": "Icon 图标",
      "zh-Hant": "Icon 圖標",
      "en": "Icon"
    },
    "description": {
      "zh-Hans": "uvx-icon 提供字体图标集，内置 156 个常见场景图标，支持主题配色、图片图标、文字标签与自定义图标库扩展。",
      "zh-Hant": "uvx-icon 提供字體圖標集，內置 156 個常見場景圖標，支持主題配色、圖片圖標、文字標籤與自定義圖標庫擴展。",
      "en": "Icon is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "image",
    "category": "basic",
    "demo": "pages-template/components/basic/image/image",
    "order": 26,
    "title": {
      "zh-Hans": "Image 图片",
      "zh-Hant": "Image 圖片",
      "en": "Image"
    },
    "description": {
      "zh-Hans": "uvx-image 提供图片常用增强能力：加载与失败占位、形状圆角、宽高自适应、原生懒加载与微信端观察器懒加载。",
      "zh-Hant": "uvx-image 提供圖片常用增強能力：加載與失敗佔位、形狀圓角、寬高自適應、原生懶加載與微信端觀察器懶加載。",
      "en": "Image is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "index-list",
    "category": "data",
    "demo": "pages-template/components/data/index-list/index-list",
    "order": 27,
    "title": {
      "zh-Hans": "IndexList 索引列表",
      "zh-Hant": "IndexList 索引列表",
      "en": "IndexList"
    },
    "description": {
      "zh-Hans": "uvx-index-list 用于展示按字母或自定义索引分组的长列表，右侧索引栏支持点击和连续滑动定位，常用于联系人、城市与机场列表。",
      "zh-Hant": "uvx-index-list 用於展示按字母或自定義索引分組的長列表，右側索引欄支持點擊和連續滑動定位，常用於聯繫人、城市與機場列表。",
      "en": "IndexList is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "input",
    "category": "form",
    "demo": "pages-template/components/form/input/input",
    "order": 28,
    "title": {
      "zh-Hans": "Input 输入框",
      "zh-Hant": "Input 輸入框",
      "en": "Input"
    },
    "description": {
      "zh-Hans": "uvx-input 提供双向绑定、输入类型、可清空、密码、前后图标与插槽、输入格式化和多种边框形状。",
      "zh-Hant": "uvx-input 提供雙向綁定、輸入類型、可清空、密碼、前後圖標與插槽、輸入格式化和多種邊框形狀。",
      "en": "Input is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "keyboard",
    "category": "form",
    "demo": "pages-template/components/form/keyboard/keyboard",
    "order": 30,
    "title": {
      "zh-Hans": "Keyboard 键盘",
      "zh-Hant": "Keyboard 鍵盤",
      "en": "Keyboard"
    },
    "description": {
      "zh-Hans": "uvx-keyboard 提供数字、身份证和车牌三种自定义键盘，内置底部弹层、工具栏、遮罩和安全区。",
      "zh-Hant": "uvx-keyboard 提供數字、身份證和車牌三種自定義鍵盤，內置底部彈層、工具欄、遮罩和安全區。",
      "en": "Keyboard is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "layout",
    "category": "basic",
    "demo": "pages-template/components/basic/layout/layout",
    "order": 31,
    "title": {
      "zh-Hans": "Layout 布局",
      "zh-Hant": "Layout 佈局",
      "en": "Layout"
    },
    "description": {
      "zh-Hans": "uvx-row 与 uvx-col 组成 12 分栏的栅格布局系统：uvx-row 定义行，uvx-col 定义列，通过 span、offset、gutter、justify、align 快速搭建页面行列布局。",
      "zh-Hant": "uvx-row 與 uvx-col 組成 12 分欄的柵格佈局系統：uvx-row 定義行，uvx-col 定義列，通過 span、offset、gutter、justify、align 快速搭建頁面行列布局。",
      "en": "Layout is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "line",
    "category": "other",
    "demo": "pages-template/components/other/line/line",
    "order": 32,
    "title": {
      "zh-Hans": "Line 线条",
      "zh-Hant": "Line 線條",
      "en": "Line"
    },
    "description": {
      "zh-Hans": "uvx-line 绘制横向或纵向线条，支持长度、颜色、虚线和细线。",
      "zh-Hant": "uvx-line 繪製橫向或縱向線條，支持長度、顏色、虛線和細線。",
      "en": "Line is a utility component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "link",
    "category": "basic",
    "demo": "pages-template/components/basic/link/link",
    "order": 33,
    "title": {
      "zh-Hans": "Link 超链接",
      "zh-Hant": "Link 超鏈接",
      "en": "Link"
    },
    "description": {
      "zh-Hans": "uvx-link 渲染为超链接文字：点击后 H5 端新窗口打开链接，App 与小程序端将链接复制到剪贴板并提示。",
      "zh-Hant": "uvx-link 渲染為超鏈接文字：點擊後 H5 端新窗口打開鏈接，App 與小程序端將鏈接複製到剪貼板並提示。",
      "en": "Link is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "list",
    "category": "data",
    "demo": "pages-template/components/data/list/list",
    "order": 34,
    "title": {
      "zh-Hans": "List 列表",
      "zh-Hant": "List 列表",
      "en": "List"
    },
    "description": {
      "zh-Hans": "uvx-list 和 uvx-list-item 基于 uni-app x 原生 list-view、list-item 实现可回收列表，支持常见信息行、缩略图、图标、徽标、开关、跳转、插槽和滚动到底部事件。",
      "zh-Hant": "uvx-list 和 uvx-list-item 基於 uni-app x 原生 list-view、list-item 實現可回收列表，支持常見信息行、縮略圖、圖標、徽標、開關、跳轉、插槽和滾動到底部事件。",
      "en": "List is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "load-more",
    "category": "data",
    "demo": "pages-template/components/data/load-more/load-more",
    "order": 35,
    "title": {
      "zh-Hans": "LoadMore 加载更多",
      "zh-Hant": "LoadMore 加載更多",
      "en": "LoadMore"
    },
    "description": {
      "zh-Hans": "uvx-load-more 用于列表底部展示加载前、加载中和没有更多数据三种状态，可配合 scroll-view、list-view 等滚动容器使用。",
      "zh-Hant": "uvx-load-more 用於列表底部展示加載前、加載中和沒有更多數據三種狀態，可配合 scroll-view、list-view 等滾動容器使用。",
      "en": "LoadMore is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "loading-icon",
    "category": "data",
    "demo": "pages-template/components/data/loading-icon/loading-icon",
    "order": 36,
    "title": {
      "zh-Hans": "LoadingIcon 加载动画",
      "zh-Hant": "LoadingIcon 加載動畫",
      "en": "LoadingIcon"
    },
    "description": {
      "zh-Hans": "uvx-loading-icon 提供菊花、圆环和半圆三种旋转加载动画，可与提示文字横向或纵向排列。",
      "zh-Hant": "uvx-loading-icon 提供菊花、圓環和半圓三種旋轉加載動畫，可與提示文字橫向或縱向排列。",
      "en": "LoadingIcon is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "loading-page",
    "category": "data",
    "demo": "pages-template/components/data/loading-page/loading-page",
    "order": 37,
    "title": {
      "zh-Hans": "LoadingPage 加载页",
      "zh-Hant": "LoadingPage 加載頁",
      "en": "LoadingPage"
    },
    "description": {
      "zh-Hans": "uvx-loading-page 以固定定位全屏显示加载动画、自定义图片和提示内容，关闭时使用淡出过渡。",
      "zh-Hant": "uvx-loading-page 以固定定位全屏顯示加載動畫、自定義圖片和提示內容，關閉時使用淡出過渡。",
      "en": "LoadingPage is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "markdown",
    "category": "other",
    "demo": "pages-template/components/other/markdown/markdown",
    "order": 38,
    "title": {
      "zh-Hans": "Markdown 渲染",
      "zh-Hant": "Markdown 渲染",
      "en": "Markdown"
    },
    "description": {
      "zh-Hans": "uvx-markdown 是面向 uni-app x 的运行时 Markdown 渲染组件。它把 Markdown 解析成结构化 Block，再用原生 view / text / scroll-view 渲染；只有块级公式和 Mermaid 会借助 iframe / web-v…",
      "zh-Hant": "uvx-markdown 是面向 uni-app x 的運行時 Markdown 渲染組件。它把 Markdown 解析成結構化 Block，再用原生 view / text / scroll-view 渲染；只有塊級公式和 Mermaid 會藉助 iframe / web-v…",
      "en": "Markdown is a utility component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "modal",
    "category": "feedback",
    "demo": "pages-template/components/feedback/modal/modal",
    "order": 39,
    "title": {
      "zh-Hans": "Modal 模态框",
      "zh-Hant": "Modal 模態框",
      "en": "Modal"
    },
    "description": {
      "zh-Hans": "uvx-modal 用于消息提示、操作确认和当前页面内的模态交互，支持异步确认、自定义正文和自定义按钮。",
      "zh-Hant": "uvx-modal 用於消息提示、操作確認和當前頁面內的模態交互，支持異步確認、自定義正文和自定義按鈕。",
      "en": "Modal is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "navbar",
    "category": "navigation",
    "demo": "pages-template/components/navigation/navbar/navbar",
    "order": 40,
    "title": {
      "zh-Hans": "Navbar 导航栏",
      "zh-Hant": "Navbar 導航欄",
      "en": "Navbar"
    },
    "description": {
      "zh-Hans": "uvx-navbar 提供页面顶部导航、返回、左右操作、固定定位和滚动透明效果。",
      "zh-Hant": "uvx-navbar 提供頁面頂部導航、返回、左右操作、固定定位和滾動透明效果。",
      "en": "Navbar is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "no-network",
    "category": "feedback",
    "demo": "pages-template/components/feedback/no-network/no-network",
    "order": 41,
    "title": {
      "zh-Hans": "NoNetwork 无网络提示",
      "zh-Hant": "NoNetwork 無網絡提示",
      "en": "NoNetwork"
    },
    "description": {
      "zh-Hans": "uvx-no-network 自动获取并监听网络状态，在断网时显示全屏提示、重试按钮和结果反馈。",
      "zh-Hant": "uvx-no-network 自動獲取並監聽網絡狀態，在斷網時顯示全屏提示、重試按鈕和結果反饋。",
      "en": "NoNetwork is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "notice-bar",
    "category": "feedback",
    "demo": "pages-template/components/feedback/notice-bar/notice-bar",
    "order": 42,
    "title": {
      "zh-Hans": "NoticeBar 滚动通知",
      "zh-Hant": "NoticeBar 滾動通知",
      "en": "NoticeBar"
    },
    "description": {
      "zh-Hans": "uvx-notice-bar 用于在页面内展示简短公告，支持横向连续滚动、纵向轮播、横向步进和点击跳转。",
      "zh-Hant": "uvx-notice-bar 用於在頁面內展示簡短公告，支持橫向連續滾動、縱向輪播、橫向步進和點擊跳轉。",
      "en": "NoticeBar is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "notify",
    "category": "feedback",
    "demo": "pages-template/components/feedback/notify/notify",
    "order": 43,
    "title": {
      "zh-Hans": "Notify 消息提示",
      "zh-Hant": "Notify 消息提示",
      "en": "Notify"
    },
    "description": {
      "zh-Hans": "uvx-notify 从页面顶部滑入通知消息，支持四种主题、自动关闭、安全区、自定义图标和命令式调用。",
      "zh-Hant": "uvx-notify 從頁面頂部滑入通知消息，支持四種主題、自動關閉、安全區、自定義圖標和命令式調用。",
      "en": "Notify is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "number-box",
    "category": "form",
    "demo": "pages-template/components/form/number-box/number-box",
    "order": 44,
    "title": {
      "zh-Hans": "NumberBox 步进器",
      "zh-Hant": "NumberBox 步進器",
      "en": "NumberBox"
    },
    "description": {
      "zh-Hans": "uvx-number-box 用于数值加减和输入，支持范围、步长、整数、小数位、长按、异步变更和按钮插槽。",
      "zh-Hant": "uvx-number-box 用於數值加減和輸入，支持範圍、步長、整數、小數位、長按、異步變更和按鈕插槽。",
      "en": "NumberBox is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "overlay",
    "category": "feedback",
    "demo": "pages-template/components/feedback/overlay/overlay",
    "order": 45,
    "title": {
      "zh-Hans": "Overlay 遮罩层",
      "zh-Hant": "Overlay 遮罩層",
      "en": "Overlay"
    },
    "description": {
      "zh-Hans": "uvx-overlay 在页面内容上方显示半透明遮罩，适合配合弹出层、加载状态或自定义浮层使用。",
      "zh-Hant": "uvx-overlay 在頁面內容上方顯示半透明遮罩，適合配合彈出層、加載狀態或自定義浮層使用。",
      "en": "Overlay is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "parse",
    "category": "other",
    "demo": "pages-template/components/other/parse/parse",
    "order": 47,
    "title": {
      "zh-Hans": "Parse 富文本",
      "zh-Hant": "Parse 富文本",
      "en": "Parse"
    },
    "description": {
      "zh-Hans": "uvx-parse 解析并渲染 HTML 富文本，支持文本选择、标签默认样式、相对地址补全、图片预览、链接跳转、锚点定位和页面标题设置。",
      "zh-Hant": "uvx-parse 解析並渲染 HTML 富文本，支持文本選擇、標籤默認樣式、相對地址補全、圖片預覽、鏈接跳轉、錨點定位和頁面標題設置。",
      "en": "Parse is a utility component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "pick-color",
    "category": "form",
    "demo": "pages-template/components/form/pick-color/pick-color",
    "order": 48,
    "title": {
      "zh-Hans": "PickColor 颜色选择器",
      "zh-Hant": "PickColor 顏色選擇器",
      "en": "PickColor"
    },
    "description": {
      "zh-Hans": "uvx-pick-color 提供底部弹出的颜色选择器，支持饱和度、亮度、色相、透明度、预设颜色和 HEX/RGBA 展示。",
      "zh-Hant": "uvx-pick-color 提供底部彈出的顏色選擇器，支持飽和度、亮度、色相、透明度、預設顏色和 HEX/RGBA 展示。",
      "en": "PickColor is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "picker",
    "category": "form",
    "demo": "pages-template/components/form/picker/picker",
    "order": 49,
    "title": {
      "zh-Hans": "Picker 选择器",
      "zh-Hant": "Picker 選擇器",
      "en": "Picker"
    },
    "description": {
      "zh-Hans": "uvx-picker 在底部弹层中提供单列、多列和联动滚轮选择，支持字符串、数字及对象选项和完整的实例方法。",
      "zh-Hant": "uvx-picker 在底部彈層中提供單列、多列和聯動滾輪選擇，支持字符串、數字及對象選項和完整的實例方法。",
      "en": "Picker is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "popup",
    "category": "feedback",
    "demo": "pages-template/components/feedback/popup/popup",
    "order": 50,
    "title": {
      "zh-Hans": "Popup 弹出层",
      "zh-Hant": "Popup 彈出層",
      "en": "Popup"
    },
    "description": {
      "zh-Hans": "uvx-popup 提供顶部、底部、左右侧和居中弹出的通用内容容器，内置遮罩、过渡动画、安全区和关闭按钮。",
      "zh-Hant": "uvx-popup 提供頂部、底部、左右側和居中彈出的通用內容容器，內置遮罩、過渡動畫、安全區和關閉按鈕。",
      "en": "Popup is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "progress",
    "category": "data",
    "demo": "pages-template/components/data/progress/progress",
    "order": 51,
    "title": {
      "zh-Hans": "Progress 进度条",
      "zh-Hant": "Progress 進度條",
      "en": "Progress"
    },
    "description": {
      "zh-Hans": "uvx-line-progress 用于展示任务或操作的当前进度，支持百分比文字、自定义颜色、高度和轨道内容。",
      "zh-Hant": "uvx-line-progress 用於展示任務或操作的當前進度，支持百分比文字、自定義顏色、高度和軌道內容。",
      "en": "Progress is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "qrcode",
    "category": "data",
    "demo": "pages-template/components/data/qrcode/qrcode",
    "order": 52,
    "title": {
      "zh-Hans": "QRCode 二维码",
      "zh-Hant": "QRCode 二維碼",
      "en": "QRCode"
    },
    "description": {
      "zh-Hans": "uvx-qrcode 根据文本内容生成二维码，支持纠错等级、边距、颜色、圆角/圆点风格、中心图片以及组件实例导出和保存。",
      "zh-Hant": "uvx-qrcode 根據文本內容生成二維碼，支持糾錯等級、邊距、顏色、圓角/圓點風格、中心圖片以及組件實例導出和保存。",
      "en": "QRCode is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "radio",
    "category": "form",
    "demo": "pages-template/components/form/radio/radio",
    "order": 53,
    "title": {
      "zh-Hans": "Radio 单选框",
      "zh-Hant": "Radio 單選框",
      "en": "Radio"
    },
    "description": {
      "zh-Hans": "uvx-radio 单选框，配合 uvx-radio-group 管理单选值，支持圆、方、卡片三种形状、禁用、自定义颜色、图标位置与插槽自定义。",
      "zh-Hant": "uvx-radio 單選框，配合 uvx-radio-group 管理單選值，支持圓、方、卡片三種形狀、禁用、自定義顏色、圖標位置與插槽自定義。",
      "en": "Radio is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "rate",
    "category": "form",
    "demo": "pages-template/components/form/rate/rate",
    "order": 54,
    "title": {
      "zh-Hans": "Rate 评分",
      "zh-Hant": "Rate 評分",
      "en": "Rate"
    },
    "description": {
      "zh-Hans": "uvx-rate 用于星级评分，支持整数、半星、最小值、只读、禁用、自定义图标和滑动选择。",
      "zh-Hant": "uvx-rate 用於星級評分，支持整數、半星、最小值、只讀、禁用、自定義圖標和滑動選擇。",
      "en": "Rate is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "read-more",
    "category": "other",
    "demo": "pages-template/components/other/read-more/read-more",
    "order": 55,
    "title": {
      "zh-Hans": "ReadMore 展开阅读更多",
      "zh-Hant": "ReadMore 展開閱讀更多",
      "en": "ReadMore"
    },
    "description": {
      "zh-Hans": "uvx-read-more 折叠超出高度的内容，并提供展开和收起操作。",
      "zh-Hant": "uvx-read-more 摺疊超出高度的內容，並提供展開和收起操作。",
      "en": "ReadMore is a utility component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "region-picker",
    "category": "form",
    "demo": "pages-template/components/form/region-picker/region-picker",
    "order": 56,
    "title": {
      "zh-Hans": "RegionPicker 地区选择",
      "zh-Hant": "RegionPicker 地區選擇",
      "en": "RegionPicker"
    },
    "description": {
      "zh-Hans": "uvx-region-picker 在底部弹层中逐级选择树形地区数据，支持任意层级、默认回显、禁用节点和自定义标题。",
      "zh-Hant": "uvx-region-picker 在底部彈層中逐級選擇樹形地區數據，支持任意層級、默認回顯、禁用節點和自定義標題。",
      "en": "RegionPicker is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "scroll-list",
    "category": "data",
    "demo": "pages-template/components/data/scroll-list/scroll-list",
    "order": 57,
    "title": {
      "zh-Hans": "ScrollList 横向滚动列表",
      "zh-Hant": "ScrollList 橫向滾動列表",
      "en": "ScrollList"
    },
    "description": {
      "zh-Hans": "uvx-scroll-list 提供横向滚动容器、滚动进度指示器和左右边界事件，适合商品列表与横向菜单。",
      "zh-Hant": "uvx-scroll-list 提供橫向滾動容器、滾動進度指示器和左右邊界事件，適合商品列表與橫向菜單。",
      "en": "ScrollList is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "search",
    "category": "form",
    "demo": "pages-template/components/form/search/search",
    "order": 58,
    "title": {
      "zh-Hans": "Search 搜索",
      "zh-Hant": "Search 搜索",
      "en": "Search"
    },
    "description": {
      "zh-Hans": "uvx-search 提供搜索输入、清空、确认搜索、右侧操作、禁用点击和前后插槽。",
      "zh-Hant": "uvx-search 提供搜索輸入、清空、確認搜索、右側操作、禁用點擊和前後插槽。",
      "en": "Search is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "signature",
    "category": "form",
    "demo": "pages-template/components/form/signature/signature",
    "order": 59,
    "title": {
      "zh-Hans": "Signature 签名板",
      "zh-Hant": "Signature 簽名板",
      "en": "Signature"
    },
    "description": {
      "zh-Hans": "uvx-signature 提供跨端手写签名、画笔与橡皮工具、撤销重做、清空和 PNG 临时图片导出能力。",
      "zh-Hant": "uvx-signature 提供跨端手寫簽名、畫筆與橡皮工具、撤銷重做、清空和 PNG 臨時圖片導出能力。",
      "en": "Signature is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "skeleton",
    "category": "data",
    "demo": "pages-template/components/data/skeleton/skeleton",
    "order": 60,
    "title": {
      "zh-Hans": "Skeleton 骨架屏",
      "zh-Hant": "Skeleton 骨架屏",
      "en": "Skeleton"
    },
    "description": {
      "zh-Hans": "uvx-skeleton 在接口数据加载期间展示占位结构，支持线条、头像、横向并列、自定义占位块和垂直间距，加载完成后通过默认插槽显示真实内容。",
      "zh-Hant": "uvx-skeleton 在接口數據加載期間展示佔位結構，支持線條、頭像、橫向並列、自定義佔位塊和垂直間距，加載完成後通過默認插槽顯示真實內容。",
      "en": "Skeleton is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "slider",
    "category": "form",
    "demo": "pages-template/components/form/slider/slider",
    "order": 61,
    "title": {
      "zh-Hans": "Slider 滑动选择器",
      "zh-Hant": "Slider 滑動選擇器",
      "en": "Slider"
    },
    "description": {
      "zh-Hans": "uvx-slider 基于 uni-app x 原生 slider 选择范围内数值，支持范围、步长、颜色、数值显示和拖动事件。",
      "zh-Hant": "uvx-slider 基於 uni-app x 原生 slider 選擇範圍內數值，支持範圍、步長、顏色、數值顯示和拖動事件。",
      "en": "Slider is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "steps",
    "category": "navigation",
    "demo": "pages-template/components/navigation/steps/steps",
    "order": 62,
    "title": {
      "zh-Hans": "Steps 步骤条",
      "zh-Hant": "Steps 步驟條",
      "en": "Steps"
    },
    "description": {
      "zh-Hans": "uvx-steps 与 uvx-steps-item 用于展示任务进度，支持横向、竖向、圆点、图标及错误状态。",
      "zh-Hant": "uvx-steps 與 uvx-steps-item 用於展示任務進度，支持橫向、豎向、圓點、圖標及錯誤狀態。",
      "en": "Steps is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "sticky",
    "category": "navigation",
    "demo": "pages-template/components/navigation/sticky/sticky",
    "order": 63,
    "title": {
      "zh-Hans": "Sticky 吸顶",
      "zh-Hant": "Sticky 吸頂",
      "en": "Sticky"
    },
    "description": {
      "zh-Hans": "uvx-sticky 让内容滚动到指定位置后停靠在顶部，可用于操作栏、筛选栏和分组标题。",
      "zh-Hant": "uvx-sticky 讓內容滾動到指定位置後停靠在頂部，可用於操作欄、篩選欄和分組標題。",
      "en": "Sticky is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "subsection",
    "category": "navigation",
    "demo": "pages-template/components/navigation/subsection/subsection",
    "order": 64,
    "title": {
      "zh-Hans": "Subsection 分段器",
      "zh-Hant": "Subsection 分段器",
      "en": "Subsection"
    },
    "description": {
      "zh-Hans": "uvx-subsection 用于在少量互斥选项中切换，提供按钮和描边分段两种外观。选项等宽排列，适合状态筛选和视图切换。",
      "zh-Hant": "uvx-subsection 用於在少量互斥選項中切換，提供按鈕和描邊分段兩種外觀。選項等寬排列，適合狀態篩選和視圖切換。",
      "en": "Subsection is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "swipe-action",
    "category": "layout",
    "demo": "pages-template/components/layout/swipe-action/swipe-action",
    "order": 65,
    "title": {
      "zh-Hans": "SwipeAction 滑动单元格",
      "zh-Hant": "SwipeAction 滑動單元格",
      "en": "SwipeAction"
    },
    "description": {
      "zh-Hans": "uvx-swipe-action 与 uvx-swipe-action-item 配合提供滑动操作容器，支持自动关闭其他项。",
      "zh-Hant": "uvx-swipe-action 與 uvx-swipe-action-item 配合提供滑動操作容器，支持自動關閉其他項。",
      "en": "SwipeAction is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "swiper",
    "category": "layout",
    "demo": "pages-template/components/layout/swiper/swiper",
    "order": 66,
    "title": {
      "zh-Hans": "Swiper 轮播图",
      "zh-Hant": "Swiper 輪播圖",
      "en": "Swiper"
    },
    "description": {
      "zh-Hans": "uvx-swiper 展示图片或视频轮播列表，支持自动播放、循环、垂直方向、多项展示和指标器。",
      "zh-Hant": "uvx-swiper 展示圖片或視頻輪播列表，支持自動播放、循環、垂直方向、多項展示和指標器。",
      "en": "Swiper is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "switch",
    "category": "form",
    "demo": "pages-template/components/form/switch/switch",
    "order": 67,
    "title": {
      "zh-Hans": "Switch 开关选择器",
      "zh-Hant": "Switch 開關選擇器",
      "en": "Switch"
    },
    "description": {
      "zh-Hans": "uvx-switch 用于在两个互斥状态间切换，支持加载、禁用、自定义值和异步变更。",
      "zh-Hant": "uvx-switch 用於在兩個互斥狀態間切換，支持加載、禁用、自定義值和異步變更。",
      "en": "Switch is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "tabbar",
    "category": "navigation",
    "demo": "pages-template/components/navigation/tabbar/tabbar",
    "order": 68,
    "title": {
      "zh-Hans": "Tabbar 底部导航栏",
      "zh-Hant": "Tabbar 底部導航欄",
      "en": "Tabbar"
    },
    "description": {
      "zh-Hans": "uvx-tabbar 与 uvx-tabbar-item 配合实现底部导航栏，支持固定定位、安全区和激活颜色。",
      "zh-Hant": "uvx-tabbar 與 uvx-tabbar-item 配合實現底部導航欄，支持固定定位、安全區和激活顏色。",
      "en": "Tabbar is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "tabs",
    "category": "navigation",
    "demo": "pages-template/components/navigation/tabs/tabs",
    "order": 69,
    "title": {
      "zh-Hans": "Tabs 标签页",
      "zh-Hant": "Tabs 標籤頁",
      "en": "Tabs"
    },
    "description": {
      "zh-Hans": "uvx-tabs 展示可滚动或固定宽度的标签栏，支持当前项、指示线和点击/变化事件。",
      "zh-Hant": "uvx-tabs 展示可滾動或固定寬度的標籤欄，支持當前項、指示線和點擊/變化事件。",
      "en": "Tabs is a navigation component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "tags",
    "category": "data",
    "demo": "pages-template/components/data/tags/tags",
    "order": 70,
    "title": {
      "zh-Hans": "Tags 标签",
      "zh-Hant": "Tags 標籤",
      "en": "Tags"
    },
    "description": {
      "zh-Hans": "uvx-tags 用于标记内容，支持主题、尺寸、形状、镂空、图标和关闭操作。",
      "zh-Hant": "uvx-tags 用於標記內容，支持主題、尺寸、形狀、鏤空、圖標和關閉操作。",
      "en": "Tags is a data display component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "text",
    "category": "basic",
    "demo": "pages-template/components/basic/text/text",
    "order": 71,
    "title": {
      "zh-Hans": "Text 文本",
      "zh-Hant": "Text 文本",
      "en": "Text"
    },
    "description": {
      "zh-Hans": "uvx-text 集成文本类常用功能：主题色、金额/日期/手机号/姓名格式化与脱敏、超链接、前后图标、多行截断和微信开放能力。",
      "zh-Hant": "uvx-text 集成文本類常用功能：主題色、金額/日期/手機號/姓名格式化與脫敏、超鏈接、前後圖標、多行截斷和微信開放能力。",
      "en": "Text is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "textarea",
    "category": "form",
    "demo": "pages-template/components/form/textarea/textarea",
    "order": 72,
    "title": {
      "zh-Hans": "Textarea 文本域",
      "zh-Hant": "Textarea 文本域",
      "en": "Textarea"
    },
    "description": {
      "zh-Hans": "uvx-textarea 提供双向绑定、自动增高、字数统计、输入格式化和多种边框样式。",
      "zh-Hant": "uvx-textarea 提供雙向綁定、自動增高、字數統計、輸入格式化和多種邊框樣式。",
      "en": "Textarea is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "toast",
    "category": "feedback",
    "demo": "pages-template/components/feedback/toast/toast",
    "order": 73,
    "title": {
      "zh-Hans": "Toast 消息提示",
      "zh-Hant": "Toast 消息提示",
      "en": "Toast"
    },
    "description": {
      "zh-Hans": "uvx-toast 提供可定制的轻提示，支持语义主题、加载状态、显示位置、透明遮罩以及关闭后的跳转、返回和回调。",
      "zh-Hant": "uvx-toast 提供可定製的輕提示，支持語義主題、加載狀態、顯示位置、透明遮罩以及關閉後的跳轉、返回和回調。",
      "en": "Toast is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "tooltip",
    "category": "feedback",
    "demo": "pages-template/components/feedback/tooltip/tooltip",
    "order": 74,
    "title": {
      "zh-Hans": "Tooltip 长按提示",
      "zh-Hant": "Tooltip 長按提示",
      "en": "Tooltip"
    },
    "description": {
      "zh-Hans": "uvx-tooltip 长按文本后显示操作气泡，支持复制、自定义按钮、上下方向、透明遮罩和复制结果提示。",
      "zh-Hant": "uvx-tooltip 長按文本後顯示操作氣泡，支持複製、自定義按鈕、上下方向、透明遮罩和複製結果提示。",
      "en": "Tooltip is a feedback component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "transition",
    "category": "basic",
    "demo": "pages-template/components/basic/transition/transition",
    "order": 75,
    "title": {
      "zh-Hans": "Transition 动画",
      "zh-Hant": "Transition 動畫",
      "en": "Transition"
    },
    "description": {
      "zh-Hans": "uvx-transition 提供进/出场过渡动画：内置 fade、slide、zoom 七种动画模式，由 JS 动画引擎逐帧驱动，并支持通过 init/step/run 组合命令式自定义动画，内容通过默认插槽传入。",
      "zh-Hant": "uvx-transition 提供進/出場過渡動畫：內置 fade、slide、zoom 七種動畫模式，由 JS 動畫引擎逐幀驅動，並支持通過 init/step/run 組合命令式自定義動畫，內容通過默認插槽傳入。",
      "en": "Transition is a basic component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "upload",
    "category": "form",
    "demo": "pages-template/components/form/upload/upload",
    "order": 76,
    "title": {
      "zh-Hans": "Upload 上传",
      "zh-Hant": "Upload 上傳",
      "en": "Upload"
    },
    "description": {
      "zh-Hans": "uvx-upload 提供图片、视频与文件的选择入口、列表预览和删除操作。文件上传由使用方在 afterRead 中执行，并通过 fileList 回传状态。",
      "zh-Hant": "uvx-upload 提供圖片、視頻與文件的選擇入口、列表預覽和刪除操作。文件上傳由使用方在 afterRead 中執行，並通過 fileList 回傳狀態。",
      "en": "Upload is a form component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "vtabs",
    "category": "layout",
    "demo": "pages-template/components/layout/vtabs/vtabs",
    "order": 77,
    "title": {
      "zh-Hans": "Vtabs 垂直选项卡",
      "zh-Hant": "Vtabs 垂直選項卡",
      "en": "Vtabs"
    },
    "description": {
      "zh-Hans": "uvx-vtabs 通过左侧分类导航切换右侧内容，支持点击定位、内容滚动联动、徽标、禁用项和非联动内容切换。",
      "zh-Hant": "uvx-vtabs 通過左側分類導航切換右側內容，支持點擊定位、內容滾動聯動、徽標、禁用項和非聯動內容切換。",
      "en": "Vtabs is a layout component for uni-app x."
    },
    "type": "component"
  },
  {
    "slug": "waterfall",
    "category": "layout",
    "demo": "pages-template/components/layout/waterfall/waterfall",
    "order": 78,
    "title": {
      "zh-Hans": "Waterfall 瀑布流布局",
      "zh-Hant": "Waterfall 瀑布流佈局",
      "en": "Waterfall"
    },
    "description": {
      "zh-Hans": "uvx-waterfall 将任意卡片内容排列为多列瀑布流。App 端基于 uni-app x 原生 waterflow 和 flow-item 实现列布局与屏外节点回收，H5 和微信小程序使用 scroll-view 与 Flex 多列回退布局。组件内部集成 uvx-load…",
      "zh-Hant": "uvx-waterfall 將任意卡片內容排列為多列瀑布流。App 端基於 uni-app x 原生 waterflow 和 flow-item 實現列布局與屏外節點回收，H5 和微信小程序使用 scroll-view 與 Flex 多列回退佈局。組件內部集成 uvx-load…",
      "en": "Waterfall is a layout component for uni-app x."
    },
    "type": "component"
  }
];

export const DEMO_ITEMS = [...COMPONENTS, ...BLOCKS, ...TEMPLATES];

export const DEMO_CATEGORIES = {
  "component": [
    {
      "id": "basic",
      "count": 8
    },
    {
      "id": "data",
      "count": 16
    },
    {
      "id": "feedback",
      "count": 9
    },
    {
      "id": "form",
      "count": 21
    },
    {
      "id": "layout",
      "count": 9
    },
    {
      "id": "navigation",
      "count": 8
    },
    {
      "id": "other",
      "count": 6
    }
  ],
  "block": [
    {
      "id": "form",
      "count": 2
    },
    {
      "id": "data",
      "count": 1
    },
    {
      "id": "layout",
      "count": 1
    }
  ],
  "template": [
    {
      "id": "auth",
      "count": 5
    },
    {
      "id": "more",
      "count": 2
    }
  ]
};

export function getDemoItems(type) {
  return DEMO_ITEMS.filter((item) => item.type === type);
}

export function getDemoItem(type, slug) {
  return DEMO_ITEMS.find((item) => item.type === type && item.slug === slug) || null;
}

export function localizeDemo(record, locale) {
  if (!record) return '';
  return record[locale] || record['zh-Hans'] || '';
}

export function demoPreview(item) {
  if (!item || item.preview === false) return '';
  return `/static/showcase/${item.type}s/${item.slug}.jpg`;
}
