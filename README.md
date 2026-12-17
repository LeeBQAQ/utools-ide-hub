# IDE Hub

在 uTools 中集中搜索、筛选并打开本机 JetBrains IDE 历史项目的 Windows 插件。纯本地离线运行：不联网、无遥测、无账号。

当前版本：1.0.1

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)
![uTools](https://img.shields.io/badge/uTools-8.x-blue)

## 功能

- 读取本机 JetBrains `recentProjects.xml`、Windows 安装登记及常见安装目录
- 按产品与规范化路径聚合项目，支持多词搜索、IDE 筛选与隐藏缺失目录
- 自动发现本机 IDE；确认可执行路径后可快速打开项目，启动后立即关闭插件窗口
- 本地展示缓存，重复打开时快速恢复列表
- 纯本地离线运行：不联网、无遥测、无账号

## 截图

截图使用合成项目与路径。

![项目列表](assets/screenshots/01-projects.png)

![搜索筛选](assets/screenshots/02-search.png)

![设置与 IDE 路径确认](assets/screenshots/03-settings.png)

## 安装与使用

1. 在 uTools 插件市场搜索 **IDE Hub** 安装，或从 [Releases](https://github.com/LeeBQAQ/utools-ide-hub/releases) 下载 `.upxs` 离线安装包。
2. 在 uTools 输入 `IDE Hub` 或 `IDE项目` 打开项目列表。
3. 在 `IDE Hub Settings` 或 `IDE设置` 中确认已有 IDE 的可执行路径；随后可按名称、路径或 IDE 搜索，按 `Enter` 或双击打开项目。

支持 Windows 10/11（x64）与 uTools 8.x（当前实测 8.0.2）。V1 支持的 IDE：IntelliJ IDEA、PyCharm、CLion、GoLand、WebStorm、PhpStorm、Rider、DataGrip、RubyMine、Android Studio。

## 数据与隐私

- 完全离线，不发起网络请求、不收集或上传数据、无遥测、无账号
- 仅在本机读取 JetBrains 历史配置、Windows 安装登记、IDE 元数据，并检查项目目录是否存在
- 不读取项目文件内容，不修改 IDE 配置、历史或项目
- 设置与展示缓存保存在 uTools 分配的插件专属本地目录；展示缓存读取期限为 7 天；清理设置会恢复默认设置并清空展示缓存内容，不删除 IDE 自身数据

## 从源码构建

环境要求：Windows 10/11（x64）、Node.js >= 20。

```sh
git clone https://github.com/LeeBQAQ/utools-ide-hub.git
cd utools-ide-hub
npm ci --ignore-scripts
npm run lint
npm run typecheck
npm run build:release
npm run check:dist:release
```

正式构建输出到 `dist-release/`。在 uTools 开发者工具中选择 `dist-release/plugin.json` 调试或打包，不要选择仓库根目录。

其他构建/校验脚本：

```sh
npm run build             # 开发构建 -> dist
npm run check:dist
npm run build:v05         # 私有验收构建 -> dist-v05
npm run check:dist:v05
npm run check:dist:v04    # 只校验已冻结的 V04 历史包，不重建
```

## 项目结构

```text
src/        应用逻辑、宿主桥接、Windows 平台层与 UI
assets/     图标与 README 截图
scripts/    构建、产物校验与 lint
docs/       产品需求、架构、设计决策、安全说明与第三方许可
```

## 文档

- [产品需求](docs/PRODUCT.md)
- [技术架构](docs/ARCHITECTURE.md)
- [设计决策](docs/DECISIONS.md)
- [安全与许可](docs/SECURITY-LICENSE.md)
- [参考资料](docs/REFERENCES.md)

## 已知限制

- 仅支持 Windows 与 JetBrains 系 IDE
- 轻量启动以精确确认的 IDE 可执行路径、`lstatSync` 检查和固定系统 `cmd /c start` 交接为边界；配置/历史/项目探测改为 Node 直接 `fs` 读取，不再做原生句柄级校验；详见 [SECURITY-LICENSE.md](docs/SECURITY-LICENSE.md) 与 [ARCHITECTURE.md](docs/ARCHITECTURE.md) §17–§19
- 首次运行需要发现本机 IDE 与历史文件，耗时取决于本机数据量

## 反馈与贡献

欢迎提交 Issue 或 Pull Request：<https://github.com/LeeBQAQ/utools-ide-hub/issues>

## License

本项目以 MIT 许可证开源，见 [LICENSE](LICENSE)。第三方依赖的许可证与通知见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
