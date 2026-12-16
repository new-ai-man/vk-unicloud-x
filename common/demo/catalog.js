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
    "slug": "login",
    "category": "auth",
    "title": {
      "zh-Hans": "登录",
      "zh-Hant": "登錄",
      "en": "Sign in"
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
    "slug": "register",
    "category": "auth",
    "title": {
      "zh-Hans": "注册",
      "zh-Hant": "註冊",
      "en": "Sign up"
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
    "slug": "forget",
    "category": "auth",
    "title": {
      "zh-Hans": "找回密码",
      "zh-Hant": "找回密碼",
      "en": "Reset password"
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
    "category": "account",
    "title": {
      "zh-Hans": "账号注销",
      "zh-Hant": "帳號註銷",
      "en": "Close account"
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
    "category": "mail",
    "title": {
      "zh-Hans": "邮箱",
      "zh-Hant": "郵箱",
      "en": "Mail"
    },
    "description": {
      "zh-Hans": "邮箱账号接入、收件箱、AI 分析和规则管理。",
      "zh-Hant": "郵箱帳號接入、收件箱、AI 分析和規則管理。",
      "en": "Mailbox setup, inbox, AI analysis and rules."
    },
    "demo": "pages/mail/index/index",
    "preview": false,
    "features": [
      {
        "zh-Hans": "多邮箱接入",
        "zh-Hant": "多郵箱接入",
        "en": "Multiple mailboxes"
      },
      {
        "zh-Hans": "AI 分类与摘要",
        "zh-Hant": "AI 分類與摘要",
        "en": "AI triage and summaries"
      },
      {
        "zh-Hans": "规则与回复",
        "zh-Hant": "規則與回覆",
        "en": "Rules and replies"
      }
    ],
    "snippet": "uni.navigateTo({\n  url: '/pages/mail/index/index',\n})",
    "type": "template"
  },
  {
    "slug": "ssr-probe",
    "category": "web",
    "title": {
      "zh-Hans": "安全加载付费内容",
      "zh-Hant": "安全載入付費內容",
      "en": "Secure paid content loading"
    },
    "description": {
      "zh-Hans": "静态托管页面通过已登录云函数获取服务端生成的全文 HTML，再用禁止脚本的 sandbox iframe srcdoc 隔离展示。",
      "zh-Hant": "靜態託管頁面透過已登入雲函數取得伺服器產生的全文 HTML，再用禁止腳本的 sandbox iframe srcdoc 隔離展示。",
      "en": "A static page fetches server-rendered HTML from an authenticated cloud function and renders it in a script-disabled sandbox iframe."
    },
    "demo": "pages/ssr-probe/ssr-probe",
    "preview": false,
    "features": [
      {
        "zh-Hans": "静态托管外壳",
        "zh-Hant": "靜態託管外殼",
        "en": "Static hosted shell"
      },
      {
        "zh-Hans": "登录后服务端生成 HTML",
        "zh-Hant": "登入後伺服器產生 HTML",
        "en": "Server-rendered after login"
      },
      {
        "zh-Hans": "sandbox srcdoc 隔离",
        "zh-Hant": "sandbox srcdoc 隔離",
        "en": "Sandboxed srcdoc isolation"
      }
    ],
    "snippet": "vk.callFunction({\n  url: 'ssr/kh/content',\n  data: { contentId: 'ssr-probe-paid' },\n})",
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
      "count": 3
    },
    {
      "id": "account",
      "count": 1
    },
    {
      "id": "mail",
      "count": 1
    },
    {
      "id": "web",
      "count": 1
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
