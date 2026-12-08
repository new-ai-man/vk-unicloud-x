# 上游归属与再分发说明

本项目是在 VK 的 `vk-unicloud-router-x` 基础上做个人化配置的模板，**不是 VK 官方项目**，也不代表 VK 或 DCloud 发布。

## 1. 本项目自有部分

以下内容由 LawyerCH 新增或修改，按根目录 `LICENSE.md` 的 MIT 许可发布：

- `.agents/` 下的开发规范、工作流、脚本、代码模板、验收场景；
- `create-vk-unicloud-x` CLI 的 `bin/`、`lib/`、`scripts/`；
- 对 README、manifest、页面文案等做的个人化调整。

## 2. 上游 VK 代码

`uni_modules/vk-unicloud/`、`uniCloud-alipay/cloudfunctions/router/` 等 VK 上游代码，版权归 VK 团队，按上游 MIT 许可使用。再分发时请保留上游版权声明。

## 3. DCloud 文档快照

`.agents/docs/` 是 DCloud 官方文档的离线快照，仅用于本地检索和给 Agent 提供依据。文档版权归 DCloud 所有，不适用本项目的 MIT 许可；对外分发时请保留来源和版权信息，不要把这些文档单独包装成自有产品。

## 4. 第三方依赖

`uni_modules/` 中除 VK 外的第三方组件、npm 依赖等，按各自 LICENSE 使用；再分发时保留对应声明。
