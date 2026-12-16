
IDE Hub V1.0 — 发布前最终集中独立审查报告

审查日期：2026-12-16
审查对象：D:/WorkSpace_myself/utools-ide-hub 当前工作区（feat_v0.1，HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，25 个受控文件修改 + 新增 docs/acceptance/V04-review.md，未暂存；diff 约 +1091/-207）。
本会话为独立只读审查：不修改业务实现、不新增测试代码、不执行 Git 写操作、不启动真实 IDE、不访问真实项目内容、不调用外部服务、不发布。仅写入本报告。

1. 实际审查基线与工作区状态

分支 feat_v0.1，HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，与用户给定一致。

实际修改文件：.gitignore、assets/generate-logo.mjs、assets/logo.png、docs/ARCHITECTURE.md、docs/DECISIONS.md、docs/SECURITY-LICENSE.md、docs/acceptance/CH05-result.md、package.json、plugin.json、scripts/build.mjs、scripts/check-dist.mjs、src/application/{hub-ports,ide-hub}.ts、src/host/utools/{application-scan,application,contracts,preload}.ts、src/platform/windows/{launcher,local-access,native-path,windows-query}.ts、src/providers/jetbrains/discovery.ts、src/ui/{index.html,index.ts,ui.css}；未跟踪 docs/acceptance/V04-review.md。

前置阅读：AGENTS.md、README.md、docs/PRODUCT.md、docs/DECISIONS.md（含 ADR-19/20/21/22/23）、docs/ARCHITECTURE.md（含 §13–§16）、docs/SECURITY-LICENSE.md、docs/RELEASE-PREPARATION.md、docs/acceptance/CH05-result.md、docs/acceptance/V04-review.md、docs/acceptance/CH03-CH04-review.md。

审查时点产物：dist（engineering）、dist-v04、dist-v05 存在；实际检查 dist-v05 并核对哈希（下表）。dist 与 dist-v04 的 preload.js mtime 早于当前源码 launcher.ts/check-dist.mjs 修改时间，属陈旧构建。

2. 审查范围与证据
2.1 源码证据（关键）

轻量启动：src/platform/windows/launcher.ts:88–121（LightweightWindowsLauncher），组合入口 src/host/utools/application.ts:21 仅接入 LightweightWindowsLauncher（旧 WindowsProjectLauncher/spawnVerifiedProcess/Shell 路径不再接入）。

冷缓存与票据：src/application/ide-hub.ts:331–382 prepareLaunch、:373–382 cachedLaunchEvidence、:384–402 launchPrepared；缓存加载 :49–52；缓存行 :97–110。

桥接：src/host/utools/preload.ts:13–16 编译期门禁、:18 enablePerformanceDiagnostics()、:167–180 prepareLaunch/launchPrepared/cancelPreparedLaunch、:184–188 launch、:144–190 冻结 bridge。

构建/产物校验：scripts/build.mjs:26 define 注入、:69–71 复制与重命名；scripts/check-dist.mjs:25–33 模式解析、:74–78 唯一门禁与运行时导入白名单（要求 node:child_process/node:crypto/node:fs/node:path）。

原生历史/预算：src/providers/jetbrains/discovery.ts:70、:136；src/platform/windows/local-access.ts:214–227。

UI：src/ui/index.ts:15 uiPerf 默认输出；renderSelection/openSelected 中启动禁用不再由扫描/缓存状态决定。

2.2 实际执行的验证命令与结果
命令/操作	退出码	实际结果
npm run lint	0	Lint passed: 23 TypeScript files；静态层与选定 API 守卫，非安全证明
npm run typecheck	0	tsc --noEmit 通过
node scripts/check-dist.mjs（engineering）	1	AssertionError：实际运行时导入 [node:child_process,node:crypto,node:path]，期望包含 node:fs；dist 为陈旧构建
node scripts/check-dist.mjs --v04	1	同上；dist-v04 preload.js 为冻结旧构建（225182 字节），不含 node:fs
node scripts/check-dist.mjs --v05	0	九文件、复制许可/资源、manifest、CSP、PNG、JS 语法、桥标记、v05 门禁通过
git --no-pager diff --check	0	仅既有 LF/CRLF 提示
node .superpowers/v05-isolated-probe.cjs	1	PASS=41，FAIL=5，并出现 HARNESS FAILURE；详见第 3 节
node -e 读取 dist-v05/preload.js、ui.js	0	含 enablePerformanceDiagnostics()、IDEHub:perf、windowsVerbatimArguments:true、cmd /d /v:off /s /c start ""、LAUNCH_ENABLED/SETTINGS_WRITE_ENABLED 声明；不含 IDE_HUB_V05

dist-v05 实际产物 SHA256（读取磁盘，非运行时提取）：

preload.js 247379 / 9a82541474e07f2ed1829ede4b3464f5be46af62e2362c9891e86e66c9b33421

ui.js 53330 / 06ea382df1cbbc07367317ba6649cb7f3bb70b1ad1afd4697687b3a16354d2ce

index.html 5361 / 13c2d02f250095aa43b10c921a7a48ae87fe007bd139f1316d62907556cedabe

ui.css 13195 / c74bea597530e5d107df1713a718c366bb0a4b3c9ea5c890cac2e7ae1cceaec4

logo.png 6742 / 4c33919df773cbe3c61bc197d96b07029f8089109a77af4d811d266396d4563e

plugin.json 532 / 64e68d4281b45977325f563713b41395ef2c53173665ad57c02a04cb2d361939

LICENSE-saxes.txt 3075 / db2d2bd81e3a00ba917a9274ead0d1c70daccb57256153b0a4500c4d24d76f79

LICENSE-xmlchars.txt 1104 / 34c5712a97ed26788028028d90a760adabc83c0090953ca1aea1fa016e03b428

THIRD_PARTY_NOTICES.md 1998 / b38a80165e7e0ef4ada17b5540edf5c37d24337eb44b4914bb3b76d52d3e24f6

2.3 现有隔离探针执行结果（实际执行，非历史冒用）

node .superpowers/v05-isolated-probe.cjs：退出码 1，PASS=41、FAIL=5、另有 HARNESS FAILURE。首项为 "FAIL GATE dist-v05"：探针第 22 行模块白名单不支持 node:fs，导致无法在 VM 中加载当前 V05 preload。其余 FAIL：unconfirmed installation denied（返回 PROJECT_UNAVAILABLE 而非 INSTALLATION_UNAVAILABLE）、failed discovery retains stale snapshot, denied（实际返回 accepted:true）、actual cache decoder ... generation zero denied（返回 PROJECT_UNAVAILABLE 而非 STALE_SELECTION）、refresh during final inspection denies launch（实际 accepted:true）。这些断言针对旧架构（扫描 stale 阻止启动、缓存代次直接拒绝、依赖旧节点导入集合），与 ADR-22/ADR-23 与「后台扫描不得作为启动门禁」的新设计不一致，多数属预期语义变化而非已证实缺陷；但探针未更新，当前版本对新轻量启动/缓存快路径/解耦路径没有任何隔离回归覆盖（见 V05-FINAL-R01）。

3. 问题分级（P0 / P1 / P2 / P3）
P0

无。

P1（阻断正式发布）

V05-FINAL-P1-1 [P1] 许可、版本与发行元数据未落地。
文件：package.json（version 0.1.0、private true、license UNLICENSED、description "IDE Hub engineering baseline"）；仓库根无 LICENSE/LICENSE.md（dir 结果仅 README.md）。ADR-02/ SECURITY-LICENSE 拟采用 MIT 且要求正确权利人年份，但未执行。README.md 仍为「设计草案 v0.2 … CH01–CH05 均待执行」的立项草稿。触发条件：任何公开发布/离线包制作。影响：不满足许可证与市场发布前置，文档与实际能力矛盾。建议：正式发布前落地 LICENSE、权利人、版本号、README/发布说明、第三方通知核对与审计记录。

V05-FINAL-P1-2 [P1] 隐私与本地缓存保留/删除机制未闭合（REL-PRIVACY-01）。
文件：docs/RELEASE-PREPARATION.md、docs/DECISIONS.md ADR-17、src/application/ide-hub.ts 缓存恢复逻辑。现状：本地展示缓存默认持久化项目展示路径/名称；7 天为读取期限而非物理删除；reset 仅重置设置，不清理展示缓存；未见首次同意入口与隐私政策。影响：公开发布缺少用户知情、同意与可执行删除方法。建议：发布前完成隐私政策、保留期限/删除说明与必要合规同意机制；不得删除 IDE 自身数据。

V05-FINAL-P1-3 [P1] 不存在正式构建模式，发行产物无法生成（REL-BUILD-01）。
文件：scripts/check-dist.mjs:25–33（仅接受 engineering/--v04/--v05，拒绝 release 及未知参数）、scripts/build.mjs:26、src/host/utools/preload.ts:13–16。现状：V05 仍是私有验收模式（LAUNCH_ENABLED=true、设置可写），package 非发行配置。影响：无受控发行构建；直接改产物或绕过校验违反 ADR 约定。建议：发布前设计并实现独立 Release 构建模式、门禁/日志策略、唯一校验与实际产物指纹，最终包由开发者工具离线生成并验收。

P2（不阻断 V05 私有验收，但发布前必须处理）

V05-FINAL-R01 [P2] 现有隔离回归探针未适配新架构，当前版本无有效回归覆盖。
文件：.superpowers/v05-isolated-probe.cjs:22（仅允许 node:child_process/path/crypto，拒绝 node:fs）、:73/:75/:76/:82 旧期望。触发条件：直接运行探针。影响：轻量 CMD 启动、缓存快路径、票据、解耦路径均未被当前隔离验证覆盖；41/5 结果不能被解读为通过或失败的安全结论。建议：在授权范围内更新/补充隔离探针（另获测试授权），覆盖新 launcher 参数引用、缓存命中/失效、票据重放、刷新/退出竞态。

V05-FINAL-R02 [P2] LightweightWindowsLauncher 的 pending 无超时、无会话重置。
文件：src/platform/windows/launcher.ts:107–121；src/application/ide-hub.ts:116 suspend 不重置 launcher；preload enter 复用 hub（hub??=）。触发条件：cmd.exe 子进程挂起或既不触发 error/exit（异常环境/被杀/句柄异常），或极慢的 Shell 交接。影响：this.pending 永久为 true，后续所有启动返回 BUSY，需重载插件或重启宿主才能恢复。建议：为交接设有限超时并在超时给出不确定结果且按策略释放/隔离（不自动重试）；宿主会话 out/suspend 时明确 pending 语义并恢复可用性，保留单飞约束。

V05-FINAL-R03 [P2] 默认工程产物 dist 与冻结 V04 产物已陈旧，当前校验脚本无法通过。
文件：scripts/check-dist.mjs:78、dist/preload.js、dist-v04/preload.js、src/platform/windows/launcher.ts（mtime 晚于产物）。实际：check:dist、check:dist:v04 退出 1（缺少 node:fs 导入）。ADR-20 R02 要求默认工程版重建；当前再次回归。影响：engineering 基线不可复现；V04 冻结包与新校验脚本不兼容，发布流程无法统一验收。建议：获准重建 engineering dist 并校验；对冻结 V04 产物保留原件并明确其历史校验规则，避免同一脚本对历史包作出误导性失败；记录各模式指纹。

V05-FINAL-R04 [P2] 文档与最终实现/安全声明不一致（ADR-23 未写入 ARCHITECTURE/SECURITY-LICENSE）。
文件：docs/ARCHITECTURE.md §15（描述 checkLaunch 取得 requiresAdmin、.NET UseShellExecute ShellOpen、最终原生身份复核为启动链一部分）、§16（checkLaunch 与 Shell 重查承担实际身份复核）；docs/SECURITY-LICENSE.md 威胁模型段仍称「最终复核项目身份及安装身份，异常拒绝」「不请求提权」。实现：application.ts:21 仅接 LightweightWindowsLauncher，最终不做原生身份/祖先/元数据检查，不经 checkLaunch/shellLaunch，而是 lstatSync + cmd start。影响：安全文档对发布版本的实际保证过高，易误导复审与用户；正式发布前须修订为与 ADR-23 一致的剩余风险声明。建议：补充 ARCHITECTURE 新节与 SECURITY 新段，准确描述 lstat/CMD start 边界（本地替换、重解析、元字符受限、无原子身份绑定）。

V05-FINAL-R05 [P2] 工程性能诊断仍默认启用（REL-LOG-01）。
文件：src/host/utools/preload.ts:18（无条件 enablePerformanceDiagnostics()）；src/ui/index.ts:15（uiPerf 默认 console.info "IDEHub:perf"）；实际 dist-v05 两处均存在。影响：正式发行版会向控制台输出固定字段诊断，违反正式默认关闭要求。建议：正式构建以编译期开关关闭两端日志并纳入 check-dist 校验；V05 私有验收可保留。

V05-FINAL-R06 [P2] 单目录原始名称预算计数问题仍开放（V03-PERF-01-A）。
文件：src/providers/jetbrains/discovery.ts:70、:136 使用 names.length/visited；src/platform/windows/local-access.ts:221–227 directoryResult 先过滤名称且单目录无 visited；原生 grouped 路径按原始 names 计数。触发条件：某目录含大量被过滤名称时 legacy/单目录路径累计原始 200 名称预算可能少扣。影响：扫描枚举预算与既定上限不完全一致。建议：单目录结果携带原始 visited 并统一扣减，发布前获准回归。

P3（可延后/观察）

V05-FINAL-R07 [P3] cmd start 返回语义未验证。 launcher.ts:110–121 以 cmd 退出码判断；start 的 UAC 取消/ShellExecute 失败可能仍返回 0，UI 会显示「系统已接受启动请求」。CH05 已标注待宿主确认；建议发布前以受控非 IDE 目标验证取消/失败/普通启动语义并在文案中避免过度承诺。

V05-FINAL-R08 [P3] 前台解析依赖 enumerated.complete。 application-scan.ts:31，单产品任一来源/配置枚举部分失败即返回 LAUNCH_HISTORY_UNAVAILABLE，可能偏保守；非安全缺陷。

V05-FINAL-R09 [P3] 陈旧快照/缓存仍可启动的语义需在文档明示。 ide-hub.ts:356–360 最近完整快照在刷新失败后仍可走快速证据；cachedLaunchEvidence 不再复核历史成员资格；属 ADR-23 与用户批准的取舍，但须在发行说明/隐私与安全文档中明示。

V05-FINAL-R10 [P3] 遗留不可达的旧原生启动/Shell 代码仍打包。 dist-v05 仍包含 checkLaunch/shellLaunch/native 源码字符串，当前组合未接入；静态面增大，后续可移除或标注。

4. 已接受安全取舍与新增缺陷的区分

已接受（不重复认定为缺陷，ADR-21/22/23 与用户确认）：

名称式/CMD start 执行保留本地替换、重解析、检查-执行间短竞态；不承诺原子映像绑定或抵抗已控同用户进程。

轻量启动降低每启动原生身份/祖先/元数据复核强度，以 lstatSync 与手工绑定/固定产品路径/会话票据约束。

冷缓存快速启动不再逐次复核当前历史成员资格与项目身份；缓存为 7 天 TTL 的展示投影，凭当前唯一手工确认绑定重建安装；设置修订变化或完整扫描完成清除快速索引。

后台扫描不作为启动门禁；前台独立证据解析与一次性 60 秒票据绑定会话/修订。

本轮新增/仍开放缺陷：P1-1 许可与元数据、P1-2 隐私、P1-3 无发行构建；P2 探针失配、pending 无超时/无会话恢复、dist/dist-v04 陈旧与校验失败、文档安全声明与实现不一致、正式日志开关、单目录预算计数。

5. 逐范围结论

轻量启动安全性：实现与 ADR-23 一致；CMD 固定系统路径（ComSpec）、/d /v:off /s /c、显式拒绝 shell 元字符与控制字符、末尾反斜杠拒绝、手工绑定与固定产品路径核对、会话票据单次使用均存在；剩余风险属用户已批准取舍。未发现参数注入路径。遗留：pending 无恢复（R02）、cmd 返回语义未验证（R07）、文档不一致（R04）。

冷缓存快速启动：缓存 TTL/设置摘要由既有 project-cache 控制；快速路径要求唯一手工确认绑定、无来源级偏好、产品偏好一致；设置变更 invalidate 清空 cachedLaunchRows；完整扫描完成清除。未发现缓存授权升级或路径篡改导致的越权；陈旧/成员资格放宽为已批准风险，需文档明示（R09）。

并发与生命周期：票据一次性、60 秒过期、会话/修订/取消复核、单飞与 suspend 存在；scan 与 launch 解耦符合用户要求。风险：pending 无超时/无会话重置（R02）；旧探针未覆盖新并发路径（R01）。

发布工程：bridge 冻结、输入校验、CSP、textContent 渲染、无 Node 模块进入 renderer、产物九文件白名单与门禁声明校验均通过（V05）；但许可、隐私、发行构建、日志关闭、engineering/V04 产物陈旧未闭合。历史 P2（V03-PERF-01-A）仍开放。

6. 未验证事项及原因

未真实启动 IDE（用户禁止）；未验证 CMD start 成功/UAC 取消/失败/重复启动语义及实际延迟。

未访问真实项目内容、未修改注册表、未调用外部服务。

未更新或新增探针；现有探针 41/5 + harness 失败，不能作为当前轻量启动路径的通过证据。

未重新构建 dist/dist-v04/dist-v05；未运行旧 93 项回归；未执行 npm audit/离线包/市场提交验证。

未独立复测宿主 UI、冷启动耗时、缓存命中率。

7. 发布准入结论
事项	裁决
V05 私有验收实现静态审查（轻量启动/冷缓存/票据/解耦）	通过（有 P2 工程与文档遗留，未见新 P0/P1 安全缺陷）
正式发布	BLOCKED

阻断项：V05-FINAL-P1-1 许可与发行元数据、P1-2 隐私与缓存删除、P1-3 正式构建模式缺失；并应在发行前关闭 P2 R01–R06（探针覆盖、pending 恢复、产物同步与校验、文档安全声明一致、正式日志关闭、预算计数）。

本报告仅新增 docs/acceptance/V05-FINAL-review.md；未修改业务实现、历史审查报告、测试脚本、依赖或产物；未执行 Git 写操作；审查完成后停止，等待开发会话复核。
