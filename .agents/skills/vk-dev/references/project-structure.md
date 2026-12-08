# 项目结构速查

```text
pages/                         # 页面（uvue）
components/                    # 共享组件（可选）
static/                        # 静态资源
uniCloud-alipay/
├── cloudfunctions/router/
│   ├── index.js               # 单路由入口
│   ├── service/               # 业务逻辑（cloudObject）
│   ├── dao/                   # BaseDao 与表名配置
│   └── router.param.json      # 本地运行参数
└── database/                  # schema / index
.agents/                       # Agent 工作流（不参与构建）
```

- 页面按模块分包，`pages.json` 只由主代理合并。
- 云函数统一走 `router`，不新建独立云函数。
- 表名配置在 `dao/config.js`，不要散落在业务代码里。
