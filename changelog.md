# Changelog

## Unreleased

- 增加 4 套 AI 可读设计系统（墨白编辑部 / 产品控制台 / 暖调服务 / 清爽货架），支持项目级选择与运行时主题切换。
- 新增 `design.sh`、`check-design.sh`，页面 token 门禁接入静态验收。
- CLI 增加 `--design`，新建项目可直接指定设计系统。
- 设计系统页与文档更新，uvx 变量统一映射到设计 token。

## 1.0.0（2026-12-08）

- 基于 VK 的 `vk-unicloud-router-x` 建立个人维护的 uni-app x 模板。
- 增加 `.agents/`：开发规范、`uni-docs` 检索 skill、`vk-dev` 工作流、云函数脚本、代码模板和验收场景。
- 增加官方文档离线快照与来源索引，默认不再依赖同级 `vk-unicloud-docs`。
- 增加 `create-vk-unicloud-x` npm CLI，可在 Node 18+ 环境创建项目。
- 增加反馈表单、云函数接口和星级评分组件的示例与验收。
- 保留上游单 `router` 云函数、uni-id、vk API 和演示页面。

> 上游 vk 代码的版权与许可见 `NOTICE.md`；本项目新增和修改部分按根目录 MIT License 发布。
