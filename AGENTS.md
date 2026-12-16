# IDE Hub Agent 开发规范

## 权威顺序
用户当前明确指令 > docs/DECISIONS.md 已批准决策 > PRODUCT / ARCHITECTURE / SECURITY-LICENSE > ROADMAP > 当前章节计划。冲突先报告，不自行覆盖需求。
开始前完整阅读 README、AGENTS、DECISIONS、当前章节计划、所引用文档及已有实现、验收结果。

## 实施规则
- 按章节使用 Superpowers executing-plans（如果实际可用）；不可用须说明，不虚构调用。
- 开发过程中不新增测试或测试依赖。章节收尾先做本地自检，再询问用户是否执行测试，按获准范围执行。若需新增测试代码，由用户另行决定，并遵循全局启动模块约定。未执行的检查和缺证据的验收项按实际状态记录。
- 一个会话只实施一个获准章节；结束记录 docs/acceptance/CHxx-result.md，列命令、退出码、实际结果、失败/跳过原因、变更、待办，停止等待复核。
- 独立 Review 会话只审查并写审查报告，不修复、不提前执行下一章。
- 除非用户明确授权，不执行 git init/add/commit/push/reset/restore/stash/checkout 等 Git 写操作；不创建远程仓库或发布插件。
- 不访问、导入、复制旧 Fork 源码、素材、README、依赖目录或提交历史。使用公开官方 API、独立设计、合成 XML 样例。既有源码暴露已发生，不宣称洁净室。
- 不读取无关私密文件，不上传项目路径/内容，不修改 IDE 配置、官方插件、注册表或真实项目。
- 真实启动 IDE、打包安装、上架均须单独授权；自动化测试使用 fake launcher / 临时目录 / 合成样例。
- 不引入后端、数据库服务器、React/Vue 或非必要依赖；依赖必须有明确许可证、锁文件与审计记录。
- 文档中的设计假设不等于已实现事实。未经验证的 API、跨平台兼容必须标记。

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`LeeBQAQ/utools-ide-hub`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.
