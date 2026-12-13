# CH01 — 工程基础实施与本地自检报告

日期：2026-12-10
设计基线：v0.2（用户明确通过）；权威计划：../plans/CH01.md。
结论：工程基础及本地静态自检 PASS；宿主实测 NOT RUN；MIT 正式授权文件 NOT RUN（权利人待确认）；独立 Review 待用户执行。本章工程部分交付，不声明完整 CH01 验收或插件可用性通过。

## 1. 实施范围与环境

实际工作目录 D:/WorkSpace_myself/utools-ide-hub。启动时仅存在 15 份设计 Markdown（含 DESIGN-REVIEW），无 Git 元数据、源码和依赖；完整读取 AGENTS、README、DECISIONS、ROADMAP、CH01、PRODUCT、ARCHITECTURE、SECURITY-LICENSE、REFERENCES、CHECKLIST、DESIGN-REVIEW。保留 v0.2 设计内容。
- Windows NT 10.0.26300.0（系统版本输出）。
- Node.js v24.12.0；npm 11.6.2；Git 2.42.0.windows.1。
- uTools.exe 产品版本 8.0.2.0（仅文件元数据，不是宿主运行实测）。
- 没有访问旧 Fork、IDE 历史文件、项目目录、注册表或旧插件；没有 Git 初始化、提交、推送、真实 IDE 启动、插件安装或发布。
- 已读取 Superpowers executing-plans、using-git-worktrees、verification-before-completion，按计划顺序就地执行。新目录无 Git 且 AGENTS 禁止 Git 写操作，因此不创建 worktree、不运行依赖 Git 提交的 ledger 脚本。此报告承担实施记录。遵守 v0.2 不新增测试与测试依赖的显式约束；不使用 TDD 增加测试代码，不运行测试套件。独立 Review 由用户另开会话，不冒称已经完成。

## 2. 逐项工程验收
| CH01 任务 | 状态 | 实际交付 / 证据 |
|---|---|---|
| 1 环境与目录 | PASS | PowerShell 目录枚举与版本命令；未发现源码/Git |
| 2 公开规范与构建目标 | PASS（文档核对） | main HTML、logo PNG、preload CJS、features code/cmds/description/platform；初始 Node20 / Chrome132 / TS ES2022；实际宿主兼容仍 NOT RUN |
| 3 工具链 | PASS | package.json、package-lock.json、tsconfig.json、.gitignore、.npmrc、lint/typecheck/build/check:dist scripts；精确版本、lockfile v3、32 个 integrity 记录 |
| 4 骨架 | PASS | domain/models.ts、application/ports.ts、provider/platform/infrastructure 占位说明；核心不访问 host/Node I/O |
| 5 最小入口 | PASS（静态） | 独立 HTML、CSS、IIFE UI、CJS preload、双 feature、纯合成示例、固定本地标记接口、临时原创 256 PNG；dist 白名单和语法验证通过 |
| 6 许可与声明 | NOT RUN（项目 LICENSE）；PASS（依赖声明） | THIRD_PARTY_NOTICES.md 已创建；项目 MIT 方向已批准，但版权权利人/授权署名未确认，package private=true、license=UNLICENSED，暂不创建 LICENSE/SPDX 授权；saxes 和平台二进制包缺独立许可文件，分发前补精确上游文本 |
| 7 工程自检 | PASS | npm ci、lint、typecheck、build、check:dist、官方 npm audit 及重复构建校验均成功；业务测试 NOT RUN |
| 8 宿主实测 | NOT RUN | 用户明确暂缓，未加载、安装、写宿主数据 |
| 9 报告与停止 | PASS | 本文件；待独立 Review；不进入 CH02 |

## 3. 公开依据与技术选型
- https://www.u-tools.cn/docs/development/plugin-architecture.html ：官方运行环境表为 Electron 34.5.8、Chromium 132、Node.js 20.19.1。初始构建目标为 node20/chrome132，TypeScript ES2022。目标是编译假设，不是宿主实测结论。
- https://www.u-tools.cn/docs/development/plugin-json.html ：main、logo、preload、features 的相对路径及双入口规范；按新版 description 字段、feature.platform=win32。
- https://www.u-tools.cn/docs/development/preload.html ：preload 本地能力、CommonJS、window 桥接；https://www.u-tools.cn/docs/development/storage.html ：getPluginLocalDataPath() 专属目录。
- https://www.u-tools.cn/docs/api-reference/events.html ：onPluginEnter 事件；https://www.u-tools.cn/changelog/ ：8.0 Runtime 升级。
- 构建工具 esbuild 0.25.12；TypeScript 5.9.3；@types/node 20.19.43（按宿主主版本）；saxes 6.0.0（仅选型和锁定，未实现解析）。saxes npm metadata engines >=12.22.7、ISC；已读其 saxes.d.ts，存在 doctype 事件。CH02 需在该事件拒绝 DTD 并处理资源限额、异常；本章未实现或运行恶意 XML 测试。
- 无额外测试/测试框架依赖。lint 为 TypeScript AST 自定义静态规则（层依赖及若干禁止 API），不冒称完整 ESLint 或安全审计。check:dist 是工程产物静态校验，不是业务测试。
- 版本暂定工程 0.1.0，正式发行目标仍为 1.0.0。临时 Logo 为本地绘制的蓝色方形和白色代码括号，CH04 替换为最终原创标识。

## 4. 文件与边界
根目录新增：package.json、package-lock.json、tsconfig.json、.npmrc、.gitignore、plugin.json、THIRD_PARTY_NOTICES.md。
src/domain/models.ts：领域类型；src/application/ports.ts：reader/discovery/launcher/store/probe 接口与快照进度类型；provider/platform/infrastructure 仅 README 占位。
src/host/utools/contracts.ts、preload.ts：只暴露 info、writeMarker、readMarker 三个固定方法，不接收用户路径或命令，不执行进程。仅在手动按键时通过宿主本地目录写入/读取固定合成标记 ch01-smoke-marker-v1.txt；写入 wx 不覆盖现有文件，读取检查普通文件、长度并有界读取，错误不暴露路径。非正式 SettingsStore；后续需完整本地路径规则与安全复核，当前不声称消除重解析点/TOCTOU 风险。
src/ui/index.html、index.ts、ui.css：两入口共用静态 smoke UI，合成示例不可启动，textContent 输出，CSP 禁止网络，桥不存在时明确提示；尚未实际加载。
assets/logo.png、README.md：临时原创图标及来源说明。scripts/lint.mjs、build.mjs、check-dist.mjs：静态规则、打包、白名单校验。
dist/ 仅 7 文件：plugin.json、index.html、preload.js、ui.js、ui.css、logo.png、THIRD_PARTY_NOTICES.md。选择 dist/plugin.json，不选择根目录模板。无 node_modules、个人数据、测试文件、Git 或旧代码。

## 5. 本地自检记录
以下命令均在项目目录执行；无单独测试代码或运行测试套件。
| 命令 | 退出码 | 实际结果 |
|---|---:|---|
| npm install --ignore-scripts --no-audit --no-fund | 0 | added 7 packages；生成 lockfile |
| npm ci --ignore-scripts --no-audit --no-fund | 0 | added 7 packages in 613ms |
| npm run lint | 0 | Lint passed: 5 TypeScript files; layer imports and prohibited APIs |
| npm run typecheck | 0 | tsc --noEmit 无错误 |
| npm run build | 0 | Build complete: dist/plugin.json |
| npm run check:dist | 0 | exact 7-file allowlist, manifest, HTML/CSP, PNG dimensions, JS syntax, narrow smoke bridge |
| npm audit --audit-level=high --json | 1 | 当前 npmmirror audit API HTTP 404 NOT_IMPLEMENTED；不是漏洞结论 |
| npm audit --registry=https://registry.npmjs.org --audit-level=high --json | 0 | vulnerabilities total=0，info/low/moderate/high/critical 均 0（当时官方数据库结果，不保证无未知漏洞） |
| node -e 内联工程校验：读取 dist 各文件 SHA256、执行 scripts/build.mjs、比较哈希、执行 check-dist | 0 | 7 个文件重复构建字节一致；无 .git 目录 |
| 更新第三方声明后 npm run lint && npm run typecheck && npm run build && npm run check:dist | 0 | 全部再次通过（最终声明文件更新后） |
| 业务/隔离测试 | NOT RUN | 遵循 AGENTS 和用户本轮仅本地自检要求，没有新增测试或测试依赖 |

过程问题：首次创建 src 文件前父目录不存在（ENOENT），创建目录后重新写入；临时 Logo 初次生成时 Drawing2D 类型名拼写错误，纠正后静态检查验证 PNG 256x256。以上均不影响最终构建。依赖许可证探查中 findstr saxes README 无 license/copyright 命中，返回 1；因此依赖声明明确记录缺少独立许可证文件，不将其误记为已归档。未改全局 npm registry，官方 audit 使用单次参数。

## 6. 依赖与许可
实际安装 7 个包：typescript 5.9.3 Apache-2.0、esbuild 0.25.12 MIT、@esbuild/win32-x64 0.25.12 MIT、@types/node 20.19.43 MIT、undici-types 6.21.0 MIT、saxes 6.0.0 ISC、xmlchars 2.2.0 MIT。
lockfile v3 含根在内 33 项（含其他平台可选二进制）；实际 Win x64 安装 7 项，其他平台可选依赖未安装符合预期。npm install/ci 均 ignore-scripts，不执行第三方安装脚本；esbuild 原生包由平台可选依赖提供，构建实证成功。
saxes 与 @esbuild/win32-x64 已安装包未发现独立 LICENSE，许可证元数据明确但尚未保存对应上游原文。CH01 dist 未引入它们的代码。后续真正分发前需补齐许可/版权通知，尤其 CH02 将 saxes 打包时。详见根 THIRD_PARTY_NOTICES.md。
项目 MIT 授权未实际签发，待用户确认版权署名，禁止当前工程包公开发行。

## 7. 宿主实测（用户批准后执行）
| 项目 | 状态 |
|---|---|
| 独立 uTools 开发项目安装 dist/plugin.json | NOT RUN |
| openProjects / manageSources 搜索、事件路由 | NOT RUN |
| HTML/CSS/JS 与 CJS preload 加载 | NOT RUN |
| 实际 Electron/Node/platform/arch 信息 | NOT RUN |
| 合成标记写入 | NOT RUN |
| 完全重启 uTools 后读回标记 | NOT RUN |
| 依据实际版本复核编译目标 | NOT RUN |

手工验证步骤（尚未执行）：创建新的开发者项目身份，选择 dist/plugin.json，分别进入 IDE Hub 和 IDE Hub Settings，记录入口显示与 runtime 版本；点击写入标记，确认成功；完全退出再启动 uTools，进入同一开发项目，点击读取标记并记录 PASS/FAIL；不调用真实 IDE。旧标记存在时不覆盖，按提示读取。实际版本和 UI/API 行为尚不明，不能承诺最低兼容版本。离线包及发布实测仍属 CH05。

## 8. 复核事项及实施裁决
- 用户已批准 v0.2，工程目标采用 Node20/Chrome132，最终兼容范围待实际宿主证据；若不符，需重新构建并复核。
- 不新增/执行测试套件；收尾由用户决定是否测试，若需新增测试代码须单独授权。
- 不创建 Git、worktree、不提交、无外部发布。当前工程隔离目录已足够，独立 Review 尚未完成。
- MIT 方向已批准，但暂不代用户指定实际版权权利人；请用户确认署名后再补 LICENSE、SPDX 与 package license。
- 自定义 lint 仅有限静态约束，不代替独立安全 Review；marker bridge 的固定路径属于宿主 smoke 功能，不是生产路径安全机制。
- CH02 及后续功能没有实现；宿主缺证据不是本地隔离工程开发通过的证据，也不自动进入 CH02。待用户复核、决定是否实测、单独批准下一章。

## 9. R01 修订记录 — 独立 Review 问题复核与处理（2026-12-11）

本节为最新状态，覆盖前文关于 marker 文件读写、原 lint/构建/check-dist 及宿主步骤的旧实现描述。历史自检证据保留。原独立报告 CH01-review.md 完整读取且不修改；原审查结论 FAIL（P0=0、P1=2、P2=2、P3=1）不被实施者自行改为 PASS。使用 receiving-code-review、verification-before-completion，对实际源文件核实后执行修复。

| 问题 | 复核与处理 | 当前状态 |
|---|---|---|
| R01 P1 | 成立。原 domain/application 同组、adapter 无规则、动态 import 等漏检。lint 改为七层显式依赖矩阵；TS resolver 按实际模块路径检查普通导入/重导出及 import type；拒绝 import-equals、动态 import、非授权外部模块、链接源码；domain 不能依赖 application，adapter 仅依赖同层/核心，host 组合层不得导入 UI，UI 仅同层和 type-only bridge contract；检查若干危险标识符、计算属性、核心/界面宿主全局。 | 已修订，当前静态自检通过，待独立复核 |
| R02 P1 | 成立。采用独立报告允许的移除方案，删除文件读写方法、Node fs/path 导入、marker 名称与读写按钮；桥仅保留只读 info()，UI 清楚标示本地目录验证 NOT RUN。不存在本章 marker 文件访问能力，不借 realpath/lstat 声称消除 Windows 重解析点及 TOCTOU。 | 文件能力已移除，宿主存储实测延期，待独立复核 |
| R03 P2 | 成立。build 校验旧 dist 根和全部直接子项，仅移除白名单内的普通生成文件；意外目录/链接/未知文件拒绝并保留待人工检查。旧合法产物移除后在独立 .dist-build-* 暂存目录构建，校验成功后 rename 为 dist；失败不会发布新混合代次，finally 仅清理已知暂存产物。.gitignore 忽略暂存目录。 | 已修订，当前构建及重复构建通过 |
| R04 P2 | 成立。check-dist 校验输出根、七文件、复制资源字节一致、manifest 入口/命令、当前受限 HTML/CSP 模板、PNG IHDR、JS 语法和有限 smoke 字符串；build 使用 esbuild metafile 严格核对 CH01 两个入口各自单源且无运行时 import。输出明确不是安全证明。 | 已修订，当前静态自检通过 |
| R05 P3 | 成立，为未来可移植 clean install 风险，不是现有锁文件损坏。按审查建议保留 lockfile、现有 registry、版本及依赖不变；不重装、不升级。 | 延后发布准备阶段核实 |

设计裁决：R02 移除临时文件能力是针对当前 P1 的最小修复，不改变正式产品持久化要求。CH01 task 8 中宿主本地目录写入/跨重启读取仍是未通过的验收子项，不能仅靠用户批准立即验证；待 CH02/CH03 安全路径及存储能力具备后，另经授权补齐。双 feature、HTML、preload 和运行时版本实测仍可单独验证（本轮均 NOT RUN）。CH01 工程是否允许后续隔离实施以独立复核及用户批准为准。
lint 为有限静态护栏，不是 JS 沙箱或完整安全证明；无法穷尽别名、运行时计算等语义。未新增/执行规则攻击样例或业务测试。构建脚本的链接检查只针对受控开发目录及普通链接/真实路径，不替代 CH02 的完整 Windows 卷、重解析点及竞态控制；构建异常必须按退出码判定，禁止发布旧目录。CH01 bundle 输入白名单刻意限于两个单文件入口，未来章节增加真实依赖时按设计扩大并审核依赖与许可清单。

### R01 修改文件
- scripts/lint.mjs、scripts/build.mjs、scripts/check-dist.mjs
- src/host/utools/contracts.ts、src/host/utools/preload.ts、src/ui/index.ts、src/ui/index.html
- .gitignore、docs/acceptance/CH01-result.md
- dist 七文件由构建生成。
未改动 CH01-review.md、v0.2 权威设计、领域模型/ports、package.json、package-lock.json、第三方声明、原 Fork、宿主及 IDE。

### 修复后本地自检
| 命令 | 结果 |
|---|---|
| npm run lint | 0，5 TS 文件，static layer and selected API guardrails |
| npm run typecheck | 0，tsc --noEmit |
| npm run build | 0，两入口 bundle input verified / no runtime imports，暂存校验及发布成功 |
| npm run check:dist | 0，七文件、源资源、manifest、受限 HTML/CSP、PNG header、JS syntax、有限 smoke 字符串通过 |
| Node 内联产物核对：构建前后 SHA256、重建并再校验 | 0，7 文件 SHA256 一致，无 marker 方法/文件模块字符串、无 Git 元数据、无暂存残留 |
| 新增或运行业务测试、负向规则测试、模拟恶意文件链接、宿主实测 | NOT RUN；遵守 AGENTS、未获授权 |
| npm ci / audit | 本次未重复执行；依赖与锁文件未改变，历史结果见前文 |

最新工程状态：实施者修复及本地自检已完成，独立复核待执行（不能自行宣告审查 PASS）。宿主 NOT RUN（存储实测延期），MIT 权利人未确认及其他公开发布门禁仍保留。R05 后续处理。没有 Git 写操作、插件安装、真实 IDE 启动或 CH02 实施。
