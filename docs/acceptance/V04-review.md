# IDE Hub V04 — 最终独立审查

审查日期：2026-12-15

## 1. 基线、范围与裁决

- 实际连接设备 lbq，工作区 D:/WorkSpace_myself/utools-ide-hub，分支 feat_v0.1，HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，与用户指定一致。
- Git 只读 status/diff/diff --cached：16 个受控文件修改，491 行新增、114 行删除，无暂存变更；未发现其他未跟踪受控文件。以当前未提交工作区为准，不回退或覆盖。默认 dist、dist-v04 为忽略的构建产物。
- 完整阅读 AGENTS、PRODUCT、DECISIONS、ARCHITECTURE、SECURITY-LICENSE、CH05-result、CH03-CH04-review §22、RELEASE-PREPARATION，补读 README。ADR-19 与 ARCHITECTURE §13 为本轮权威增量契约，结合原 ADR-07/08/14–18。审查实际 diff、相关实现、当前产物与最终验收记录。加载 Superpowers requesting-code-review、verification-before-completion；当前为独立 reviewer 会话，无可调度的额外 reviewer 子 Agent，不冒称第二位审查者。
- 用户已明确 V03/V04 真实宿主及项目页、设置页、IDE 徽章、应用图标视觉验收通过；采用该用户验收结论，非本会话独立宿主操作证据。视觉冻结，不提出审美调整。
- 本次仅源码静态审查、只读 Git、文件/哈希/PNG/产物静态检查。未重新构建、未运行 lint/typecheck、未执行任何隔离/负向/真实宿主测试，未执行旧93项回归。未修改源码、测试、依赖、门禁或历史验收报告，不启动真实 IDE、不访问旧 Fork、不打包/推送/发布。

| 最终项 | 裁决 |
|---|---|
| V04 累积变更审查 | PASS（静态审查及当前冻结产物通过；有非阻断 P2 遗留） |
| V05 准入 | PASS（允许另行取得用户授权，实施专用验收模式及限定项目真实启动；本审查不授予启动权限） |
| 正式发布 | BLOCKED（发行前置与真实启动、合规及离线包验证未完成） |

无新增 P0 或阻断 V05 的 P1。新发现 V04-R01 为自动候选身份绑定的边缘一致性问题，仍要求真实原生同意与双身份复核，不是无授权写入/执行；另记录 V04-R02 默认工程产物陈旧及 V04-R03 单项清除偏好交互限制。详见第7节；不以历史93项 PASS 宣称本轮全量回归通过。

## 2. 实际变更范围

| 文件组 | 实际修改 |
|---|---|
| 构建/配置（5） | .gitignore、package.json、plugin.json、scripts/build.mjs、scripts/check-dist.mjs |
| 应用/宿主/原生确认（3） | src/application/ide-hub.ts、src/host/utools/preload.ts、src/platform/windows/windows-query.ts |
| UI（3） | src/ui/index.html、src/ui/index.ts、src/ui/ui.css |
| 原创资产（2） | assets/generate-logo.mjs、assets/logo.png |
| 文档（3） | docs/ARCHITECTURE.md、docs/DECISIONS.md、docs/acceptance/CH05-result.md |

package-lock、settings-store、native-path、local-access、launcher、provider、settings schema、project-cache 及 composition 未在本轮 diff 中修改。原 native 权限、CAS、路径及执行链不因视觉/批量改造而变化。windows-query 仅固定中文文案两处调整，原生确认方式、白名单和参数限制不变。

## 3. V04 构建与门禁审查

### 3.1 结论：PASS（当前 V04 产物），默认产物需要后续同步重建

- scripts/check-dist.mjs:25–33 buildMode 仅接受无参数 engineering 或唯一 --v04；未知参数、重复参数、--v05、--release 均按源码抛错。outputDirectory 明确映射 dist/dist-v04，拒绝未知模式。build.mjs:7–8 在任何输出清理前解析模式，检查根目录、预期普通文件及非链接对象，阶段目录独立。构建期 esbuild define 仅向 preload 注入 __IDE_HUB_V04__ 真/假（build.mjs:26）；未定义时源码保守关闭。未执行本轮反向参数测试，实施者6/6为历史证据。
- preload.ts:13–16 LAUNCH_ENABLED 固定 false；SETTINGS_WRITE_ENABLED 由编译值确定，无环境、renderer 或配置写入开关。实际两个 bundle 均为唯一布尔声明，不留运行时模式切换入口。直接未注入 bundle 不是批准的交付模式，源码保守条件不代表可抵抗被控制宿主/任意全局注入，按可信宿主模型和正式构建产物判断。
- preload.ts:43–56 action 对所有 mutates 在调用 callback 前检查写入 gate、revision 和 busy；confirmInstallation、updateSettings、resetSettings 均标为 mutates。getSettings 同时 gate writable/resettable。launch 自身检查固定 LAUNCH_ENABLED，createIdeHub 也以同一 false 传入（preload.ts:146–176）；application.ts:17–26 未注入 spawnVerifiedProcess，适配器无 execute 时拒绝。Object.freeze bridge + 不可写不可配置 window.ideHub；info 仅返回值副本。没有新增批量确认桥、任意文件操作/命令接口。独立展示缓存仍为已批准权限，不等于正式设置写入。
- check-dist.mjs:34–82 核对九普通文件、复制源字节、相对入口、CSP、脚本及 Node 导入白名单、JS 语法、唯一实际 gate 声明。build.mjs 精确检查 preload 22 个允许输入、UI 1 输入、三项内置导入，未加入新运行依赖。静态规则并不是对任意被篡改 bundle 的形式化安全证明；实际冻结 bundle 与验收指纹一致。

实际读取现存 dist/preload.js 与 dist-v04/preload.js：两端第4236行 LAUNCH_ENABLED=false；第4237行工程 false、V04 true；第4225行按 enableLaunch 注入执行器，第4282行 mutates guard、第4439行 launch guard 仍在。未执行 preload/renderer，也未重建。默认 dist 的旧 UI/图标是实施记录明确未再构建的旧产物，当前源资源校验会失败（第6节）；这是同步问题，不是模式串线或启动门禁开放。

## 4. 设置管理、候选限制与批量操作

### 4.1 CH04 遗留 P2 — 主体闭合，自动候选身份边缘仍需处理

ide-hub.ts:216–224 canUseInstallationCandidates 要求最新轮、未 suspend、无排队 refresh、revision 一致、安装发现 complete/partial。pending/failed/cancelled 不可选择，已取消轮仅在完整且同代次/同 revision 非 stale 的既有成功快照条件下例外（完整发布后退出取消缓存写入的情形）。安装发现 partial 的当前有效候选允许操作，并非使用旧快照；项目启动仍有独立快照要求。listInstallations pending 可回退展示，但 search.installationChoicesReady 由真实状态计算。
UI index.ts:250–326 将候选操作限制传到来源配对、产品偏好、候选预览与全部确认；焦点在下拉框时也不会跳过变为不可用的必要更新。手工选择目录、撤销确认、清除/保留原有偏好的应用层能力不依赖旧候选资格。单项下拉清除交互限制见 V04-R03。
应用层 updateSettings（ide-hub.ts:241–267）对新增/变化的非空偏好校验本轮同产品 verified 双身份候选，原偏好保留或清除不受限制；来源偏好按同产品及精确规范化路径比较旧值，不借大小写别名转移授权。保留真实旧手工绑定或移除允许，新增/变更绑定必须经可信预览确认。preload.ts:128–138 仍检查确切来源选择记录、后缀、产品、规范化路径及 revision，不能用 UI payload 直接新增授权。
preload.ts:108–127 自动候选预览前核验当前候选可用；原生确认前后重复检查选中 candidateId、当前 round 状态、会话、revision。单项异步预览结果与原候选 ID 未直接比较，见 V04-R01；不据此把 CH04 遗留描述为所有边缘都关闭。

### 4.2 持久化、确认及撤销 — PASS（静态）

- previewInstallation（ide-hub.ts:269–283）由受信 inspector 返回固定产品/目录/launcher 与真实双身份；manualBinding 拒绝 invalid/缺身份。token/revision 与取消控制器绑定；preload 私有深拷贝，不依赖 renderer 自报路径/身份。
- confirmInstallation（preload.ts:115–127）先消费 token、从私有预览构造固定原生请求；windows-query.ts:9–22 仅固定 reset/installation 文案、产品及长度/控制字符校验，MessageBox YesNo 默认 No，仅 Yes 返回成功。拒绝/失败/超时/会话变化不进入应用保存。ide-hub.ts:284–302 在 saveTail 中检查 epoch/signal/writable/token/revision，原生同意后再次 inspector.inspect 并精确比较 manualBinding 双身份及路径，发生变更拒绝。已确认记录按精确产品+根替换；非当前原生确认不能新增。
- updateSettings/reset/confirm 共享 serializeSave；apply 成功更新 revision，取消旧轮、旧预览与启动资格并触发刷新；CAS conflict/uncertain 关闭写入、触发安全恢复。LocalSettingsStore:14–55 仍保留原始 expected、1MiB 校验、schema 识别、CAS 与重置条件；local-access.ts 固定 settings/cache 各槽、pendingWrite、物理写开始前 session cancellation，开始后不得假称撤销；根身份变更不自动重绑。该链未因 V04 改造放宽。
- UI index.ts:284–310 合并候选与已保存确认仅依据精确 productId/installRoot 键，真实 verified 来自 provider，而非 UI 合并；失效、未发现绑定仍可撤销，待保存提示不等于授权已撤销，身份变化重新确认。撤销手工绑定后若独立 HKLM 系统信任仍成立，可按原 ADR-08 自动验证，不是旧手工授权恢复。
- 原生确认窗口失焦/超时等本轮未实测；用户验收通过已接受，但不从整体反馈推定每个异常/清理操作独立通过。

### 4.3 批量自动匹配 — PASS（静态）

index.ts:349–357：历史来源批量仅解构移除 preferredInstallationId，其余 source 对象字段、manualSources 条目、启停状态、disabledSourceIds、安装确认、显示设置、产品偏好均保留；默认启动器批量仅将 preferencesByProduct 置空。均 mark draft，须显式保存，未自动启用来源或确认安装。busy、active、writable 检查保留，UI 无偏好时禁用。空偏好不会进入新增非空授权检查。仅审查源码，不执行实际设置写入。

### 4.4 全部确认 — PASS（静态，逐项授权）

index.ts:358–411：
1. 入口检查 active/session、writable、无 dirty/busy/dialog、当前候选可用，捕获当时 needsConfirmation 且具双身份的列表；先完整显示本次路径列表，用户确认开始，不作为任何一项实际授权。
2. 确认开始后核对原 session/revision，setBusy(true) 并重绘禁用编辑控件。候选列表不在循环中追加新发现项。每项最长等待60秒当前发现就绪，250ms轮询；失败/无扫描进度/超时停止。
3. 每项从 bridge 重新取设置 revision 与候选，比较原始 ID、产品、安装根、launcher、双身份；缺失、变化或 invalid 停止。若同身份已 verified 则跳过而非重新写入。再 previewCandidate，比较实际预览和本批原始候选全部身份字段，防止同路径换对象。
4. 调用既有 confirmInstallation(token,true,revision)，这里 true 只是请求，不是信任凭证。preload 仍逐项原生 MessageBox，同意前后复核，应用层再查双身份后 CAS 保存。renderer 无批量授权快速通道。
5. 每项成功后更新设置视图并触发原有刷新，下一项等待当前 revision 发现就绪。拒绝、异常、过期 token/revision、原生超时、候选变化或 host out 停止；会话变化不会继续后续项。已成功项保留，未处理计数明确，不声称事务整体回滚。物理写已开始时退出的结果按既有安全契约处理，界面退出不承诺逆转已提交授权。

潜在正常交互限制：等待阶段允许导航到项目页但会继续批次（真正 host 退出则停止），busy 提示及原生逐项确认仍有效；非无授权风险，可按用户体验需要延后改进，不要求为此改架构。批量流程与单项身份问题区分：批量已有 same 比较，V04-R01 主要影响直接单项自动候选桥路径。

## 5. UI 与原创资产

| 范围 | 静态结论 |
|---|---|
| 设置折叠 | index.html:40–66 五个 details/summary 均无 open；index.ts:448 新 session 收起，内部列表更新不替换 details，当前会话展开状态保留 |
| 搜索/筛选 | index.ts:70–100、427–429 保留 bridge 搜索、多产品筛选、隐藏缺失、100ms debounce、100条分页；未修改领域搜索算法 |
| 选择与快捷键 | index.ts:115–178、195–219、438–445 稳定 project ID/按钮复用、aria-pressed/tabIndex、方向键边界 clamp、Enter 刷新待处理搜索再执行、双击同一 openSelected，Esc 会话及草稿保护；V04 有候选打开禁用，无候选仅跳转配置；选择 IDE 可预览，不执行 |
| 滚动及长文本 | index.ts:148–166 revealSelected 仅改 list.scrollTop，clientTop/clientHeight 与4px内边距计算，首选/选择变化与键盘/点击保障；普通滚动可有半行，符合已批准策略。ui.css:15–68 高度/宽度约束、ellipsis、tooltip/aria-label 完整路径/时间，外层不被 scrollIntoView 连带滚动 |
| 深浅主题/窄窗口/禁用 | ui.css:2–3、13–14、71–89 系统深浅色、明确禁用背景/字色、焦点样式、620/520/380/360px断点、长路径换行；尊重用户已冻结的视觉设计，不做审美优化 |
| 安全显示 | UI make/textContent、title、aria-label、固定 data-product、原生 DOM，未引入远程图片/脚本或 Node renderer 访问；静态 CSP 校验通过 |

当前结论为代码路径检查与用户视觉验收结合，不冒称独立渲染、自动化 DOM 或完整无障碍测试。

原创资源：index.ts:108–109 的十种固定字母映射（IJ/PY/CL/GO/WS/PH/RD/DG/RM/AS），ui.css:49–63 原创色板、非对称圆角和几何角标，无 vendor logo 引用或第三方图像载入；assets/generate-logo.mjs:1–48 仅 node:fs、node:zlib，使用本地几何图形、4x采样、透明 RGBA 合成、PNG chunk/CRC，无字体文件/外部资产。未访问旧 Fork，不以源码或哈希独立证明全部版权来源/商标权利，不宣称洁净室。原作者/用户原创权利确认及市场名称仍属发行前置。未重运行会覆盖 logo 的生成器。
本次实读 PNG：256×256、bitDepth 8、colorType 6（RGBA）、Windows Bitmap Format32bppArgb、左上角 alpha=0、中心 alpha=255；assets/logo.png 与 dist-v04/logo.png 同 SHA256、6742字节。用户实际视觉冻结确认保持。

## 6. 本轮实际验证证据（区分历史测试）

实际远程 Node v24.12.0 / npm 11.6.2。用户宿主版本及 runtime 来自 CH05-result 历史记录（uTools 8.0.2.0、Node 20.19.1、Electron 34.5.8、win32/x64），非本次查询运行实例所得。

| 检查 | 结果 |
|---|---|
| git rev-parse HEAD/status/diff --stat/diff --cached | 指定HEAD一致；16文件、491+/114-、未暂存 |
| git --no-optional-locks diff --check | exit 0；仅既有 LF/CRLF 提示 |
| node scripts/check-dist.mjs --v04（现有产物只读静态检查，JS仅语法检查） | exit 0，九文件、复制源、manifest、CSP、PNG、语法、bridge 与 v04 gate PASS |
| node scripts/check-dist.mjs（现有工程产物只读检查） | exit 1，Source mismatch: index.html，check-dist.mjs:39；默认 dist 未随最终UI/图标重建，属于已知陈旧产物，详见 V04-R02 |
| 实际两个 preload gate/注入/guard 文本核查 | dist=false/false；dist-v04 launch=false/settings=true |
| 最终 dist-v04 全九项哈希 | 9/9 与 CH05-result 最终冻结记录一致 |
| PNG header/Bitmap 像素格式与 alpha | 如第5节，PASS |
| .dist-build-* 残留 | 0 |
| 历史八个 .superpowers 回归探针文件 | 当前工作区0个；未执行旧93项 |
| lint/typecheck/build/反向模式/功能隔离/宿主 | 本轮 NOT RUN；不将历史记录当新证据 |

本轮静态产物校验不是功能测试，不执行实际 bundle，不产生或覆盖运行产物；默认工程检查的失败保留原样，不执行修复。未读取/写入真实设置、缓存或用户项目内容。

冻结 V04 产物（独立实读）：

| 文件 | 字节 | SHA256 |
|---|---:|---|
| LICENSE-saxes.txt | 3075 | DB2D2BD81E3A00BA917A9274EAD0D1C70DACCB57256153B0A4500C4D24D76F79 |
| LICENSE-xmlchars.txt | 1104 | 34C5712A97ED26788028028D90A760ADABC83C0090953CA1AEA1FA016E03B428 |
| THIRD_PARTY_NOTICES.md | 1998 | B38A80165E7E0EF4ADA17B5540EDF5C37D24337EB44B4914BB3B76D52D3E24F6 |
| index.html | 5361 | 13C2D02F250095AA43B10C921A7A48AE87FE007BD139F1316D62907556CEDABE |
| logo.png | 6742 | 4C33919DF773CBE3C61BC197D96B07029F8089109A77AF4D811D266396D4563E |
| plugin.json | 532 | 64E68D4281B45977325F563713B41395EF2C53173665AD57C02A04CB2D361939 |
| preload.js | 225182 | C704E419EB2D378716601DF7CB2BBE2253EE88FD950AAE5960761EBE4ABBC9E4 |
| ui.css | 13195 | C74BEA597530E5D107DF1713A718C366BB0A4B3C9EA5C890CAC2E7AE1CCEAEC4 |
| ui.js | 51124 | 675BD8BEF1E139C82C9588288C9080527AD0D7F27296B371D98950410FE0C523 |

package-lock SHA256 71443A2EAF45E3F86E5B09FB61FE47034052AF6B76C635784C7E18D729C38A38；历史 CH03-CH04-review SHA256 61B0E7F13C4FFEB97A52FE59992039684632876FFBFAE0BB027320553D4EF536，与本机 CH05 最终记录一致（不拿另一设备 §22 写入前哈希替代）。现有工程 preload FB5A4D415E1EA89CD266C33A3A26EB3C3C240976DCD65FCF49103B0EEFDF0A01，旧 ui 13C1DB1F69D857F526C1B4991EC52EBD288290409A93DAE9F34A51698BC126CB，均与此前双模式构建记录匹配。工程旧 HTML/CSS/logo 与冻结V04不同；不当作当前源码完整产物。

## 7. 问题分级、复现条件及整改建议

除 V04-R02 实际静态校验失败，以下具体复现条件均为静态推导，未新增探针或触发真实设置/原生授权。

### 7.1 阻断 V05 准入

无新增 P0/P1 阻断项。当前 V04 launch 仍关闭，逐项人工原生授权、真实身份/CAS、旧快照及最终启动 guard 未被削弱。V05 准入 PASS 是独立审查许可结论，不是 V05 模式实现/用户执行授权或真实启动通过。

### 7.2 不阻断 V05、正式发布前必须关闭

**V04-R01 [P2] 单项自动候选身份与新预览未直接绑定（新发现，CH04 旧候选限制边缘）。**
文件：src/host/utools/preload.ts:69–74、108–127；src/application/ide-hub.ts:269–302；对比 src/ui/index.ts:390–399。
复现条件：扫描当前候选 A，正常升级/替换后同根路径变为合法同产品 B（根或 launcher 文件身份不同），尚未新一轮发现；调用单项 previewCandidate(A.id) 时 h.previewInstallation 已读取 B，并保存 trustedPreview=B、trustedCandidateId=A.id。candidateCurrent 只确认 A.id 仍在最新发现列表且状态可用；未比较 A 与 B 的 ID/双身份，因此原生同意后若 B 保持不变可保存 B。批量路径明确比较 preview 与 original，发生变化会拒绝。
影响：自动候选链无法严格证明预览属于原发现对象，与 ADR-19“候选变化重新确认/仅当前候选”边缘契约不完全一致。但 B 确实重新预览、由原生对话框显示确切产品/目录/launcher，并需用户主动 Yes、后续 fresh inspect 与 B 双身份一致、CAS 保存；不存在跳过原生同意或直接启动，V05 最终验证仍使用保存后新一轮权威快照及实际身份。故为 P2 一致性问题而非无授权信任提升。
建议：自动 previewCandidate 绑定候选的完整精确身份/路径，返回预览前比较 ID/产品/root/launcher/双身份，原生同意前后再与当前有效候选及预览相比较；变化时清除 token 并要求刷新/重选。手工选择目录仍单独走原链。建议在 V05 实施准备时一并收敛，最迟正式发行前关闭；不为此阻断获准的限定项目测试。补充身份更替/拒绝用例须另获测试授权。

**V04-R02 [P2] 默认工程产物与最终工作区资源不同步（实际确认，已知构建边界）。**
文件：scripts/check-dist.mjs:34–40、src/ui/index.html/ui.css、assets/logo.png；dist/index.html 与 dist-v04/index.html。
复现：当前默认 node scripts/check-dist.mjs exit1，Source mismatch: index.html；默认 HTML 5330字节 vs V04 5361，旧 logo 4828 vs 6742，旧 CSS/ui.js。两个 bundle 的门禁实际符合各模式，V04 完整9文件校验 exit0。
影响：不能将旧 dist 宣称为当前冻结源码构建，不能作为 V05/Release 最新交付基线。实施记录已明确后续视觉轮只构建 V04，非未知污染或跨门禁错误。
建议：下一次获准构建时同步重建工程 dist 并独立校验，保留已验收 dist-v04 不被覆盖；V05 单独目录。正式发布前记录各模式的实际指纹与源对应关系。当前不重建，不阻断 V05 准入。

**V03-PERF-01-A [P2] 原单目录原始名称预算 — OPEN。**
local-access.ts:214–227 先过滤名称、单目录无 visited；discovery.ts:70、136 按 filtered names.length 或 optional visited 扣减，grouped 路径仍按原始数。含大量被过滤目录名的 legacy/source 枚举可少扣累计200原始名称预算。原4槽、单次限制、候选限制及 truncated 降级仍在；本轮文件未变更。正式发布前统一原始 visited 并经授权做边界回归。无需性能重构。

**REL-LOG-01 [P2] 正式诊断开关 — OPEN。**
preload.ts:18、ui/index.ts:15，现有实际两个 preload.js:4239 无条件启用，UI 独立输出；既有脱敏字段边界不变。发行时两端默认关闭并由正式构建校验保证；V05 验收可保留工程诊断，不能默认正式输出。

**REL-PRIVACY-01 [P1，公开发布] — OPEN。**
RELEASE-PREPARATION 仍为草稿，实际 preload enter 自动初始化/扫描/缓存，未引入首次隐私同意入口；七天是读取期限非删除，reset 只重置设置，不能声称同时清理全部缓存。用户已授权个人测试，不代表公众同意。按发行时官方规则核对隐私政策、必要数据范围、首次同意、明确可执行修改/删除方法和联系渠道；不得删除IDE配置。未重新在线核实平台条款，本报告沿用 §22 与现有文档发行要求，不作法律结论。

**REL-BUILD-01 [P1，正式构建] — PARTIAL。**
ADR-19 V04 独立验收模式、固定编译门禁与校验已落实；正式 V05/Release 模式仍明确拒绝（check-dist.mjs:25–33、66–73，preload.ts:13–16）。package.json 仍 0.1.0/private/UNLICENSED。V05 应先获授权设计并落实独立模式/目录、门禁及匹配校验；禁止直接改验收 bundle、绕过校验或使用旧 dist。当正式发布时还需发行版本、许可、正式日志策略及最终包证据。V05 模式缺失是下一阶段实施任务，不是本轮准入否决理由。

### 7.3 可延后且不阻断（非安全/发行必要）

**V04-R03 [P3] 个别旧偏好清除 UI 限制。** index.ts:265–270、311–315 在发现不可用时禁用整个下拉框，虽然应用层允许清除已有偏好，但 UI 此时无法单项选择“自动匹配”；批量 autoSources/autoDefaults 仍可清除对应整组偏好，撤销仍可用。复现条件：已有一个手工偏好，扫描 pending，用户仅想清除该项；需等发现恢复或使用整组清除。影响为局部管理不便，保守禁用不构成授权放宽。后续若用户需要，可增加显式单项清除动作，不必破坏冻结布局或为此重构。
批次期间导航仍可切换页面（真正 host out 停止），若用户反馈困惑可补明确取消/进度提示；现有逐项原生确认与 busy 约束保留。手动滚动边缘允许半行、极小尺寸徽章/图标及已接受的首屏延迟不再提出审美或性能迭代。A13 既定基准仍是发行前验证，不等同继续优化。

## 8. V05 执行建议与正式发布门禁

1. 用户复核本报告后另行明确授权 V05，指定可信安装、目标项目和测试边界。以当前源与已验收 dist-v04 指纹为起点，保持默认双 false、V04 settings=true/launch=false；V05 独立目录与明确编译期模式、对应唯一 gate 验证、未知模式拒绝，不能直接修改当前验收包或跳过 check-dist。建议同时解决 V04-R01 并同步默认工程构建，所需新增/复跑探针另行授权。
2. V05 仅用户主动启动指定已确认同产品项目；验证有效 generation/revision、拒绝旧磁盘缓存/失效项目/未确认安装、最终固定NTFS及双身份/项目身份、独立参数 shell:false、受控 cwd/env、不自动重试与重复请求；接受 ADR 已批准名称式短竞态，不扩大到抵抗已控同用户恶意软件。实际 IDE 接受进程与打开指定项目分别记录。未经用户授权不得执行本步骤。
3. 公开发布前关闭第7.2各项及原 §22 发行前置；用户明确许可与权利人、市场名称/商标/素材权利、开发者联系渠道、隐私政策和同意/删除机制。当前 LICENSE/LICENSE.md 不存在，未获 MIT 授权，不宣称许可完成。依赖版本/复制许可与白名单本轮静态通过，未执行联网漏洞审计；A13 1k/10k 测量未完成；真实支持版本组合、离线 .upxs、安装/升级/回滚及最终包指纹待验收。README 仍为原立项草稿，RELEASE-PREPARATION 构建描述为历史状态，发行时同步文档，不覆盖历史审查。正式市场提交需再次用户明确批准。

最终：V04 累积变更审查 PASS；V05 准入 PASS；正式发布 BLOCKED。仅新增本报告，保留历史报告；本轮不修复、不重建、不解锁、不执行未经授权测试、不启动 IDE、不发布。回读确认后停止。
