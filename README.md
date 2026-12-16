# IDE Hub

IDE Hub 是 uTools 的本地 Windows 插件，用来集中搜索、筛选并打开本机 JetBrains IDE 的历史项目。无账号、无网络请求、无遥测。

## 当前状态

V05 私有验收中，用户已反馈扫描不影响打开、轻量启动常态基本秒开并明确确认冷缓存快速启动验收通过；2026-12-16 已按 `V05-FINAL-review.md` 与 ponytail-review 修复一批问题，记录见 [CH05-result.md](docs/acceptance/CH05-result.md)。正式发布仍需完成真实宿主/IDE 复验、市场名称/商标与离线包验收；不要将仓库内任何构建直接上架。

## 功能

- 读取本机 JetBrains `recentProjects.xml`、Windows 安装登记与已知安装目录；按产品与规范化路径聚合、多词搜索、筛选与隐藏缺失。
- 显示各产品安装候选；用户确认 IDE 可执行路径后才可作为启动候选。
- V05/Release 轻量启动：仅使用当前设置中精确匹配的已确认手工绑定，经固定 `ComSpec` 执行 `cmd /d /v:off /s /c start` 交接；不自动提权、不自动重试。
- 本地设置与 7 天展示缓存；清理设置会同时清空展示缓存内容。

## 环境与命令

需要 Windows 10/11（x64）与 uTools 8.x（首个实测目标 8.0.2）；构建需要 Node.js >= 20。

```sh
npm ci --ignore-scripts
npm run lint
npm run typecheck
npm run build             # engineering -> dist（启动/设置写入均关闭）
npm run check:dist
npm run build:v05         # V05 私有验收 -> dist-v05（启动/设置写入开启、诊断开启）
npm run check:dist:v05
npm run build:release     # 正式构建模式 -> dist-release（诊断关闭）
npm run check:dist:release
npm run check:dist:v04    # 只按历史哈希校验冻结 V04 包，禁止重建或覆盖
```

在 uTools 开发者工具中选择对应输出目录的 `plugin.json`；不要选择仓库根目录，也不要把 `dist`/`dist-v05` 当作正式发布包。正式打包与发布仍需用户明确授权。

## 安全边界与已知限制

V05/Release 轻量启动以 `lstatSync`、精确手工确认绑定、固定产品启动器、路径字符限制和一次性 60 秒票据为边界；不再执行最终原生身份/祖先/元数据复核，接受本地替换、重解析点和检查-执行间竞态。真实 UAC/普通启动语义仍待宿主复验。详见 [SECURITY-LICENSE.md](docs/SECURITY-LICENSE.md) 与 [ARCHITECTURE.md](docs/ARCHITECTURE.md) §17–§18。

## 文档

- [AGENTS.md](AGENTS.md)：Agent 执行规范。
- [产品需求](docs/PRODUCT.md)、[技术架构](docs/ARCHITECTURE.md)、[设计决策](docs/DECISIONS.md)、[安全与许可](docs/SECURITY-LICENSE.md)。
- [发布准备](docs/RELEASE-PREPARATION.md)、[验收清单](docs/acceptance/CHECKLIST.md)。
- [CH05 验收与修复记录](docs/acceptance/CH05-result.md)、[V05 最终审查报告](docs/acceptance/V05-FINAL-review.md)。

## 许可证

MIT，见 [LICENSE](LICENSE)。第三方依赖许可证与通知见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
