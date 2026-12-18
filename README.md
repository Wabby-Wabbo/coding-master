# Coding Master

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![DSH 0.3.0-rc.3](https://img.shields.io/badge/DSH-0.3.0--rc.3-blue.svg)](https://github.com/deepseek-ai/deepseek-harness)
[![GitHub Actions CI](https://img.shields.io/badge/CI-workflow-2088ff.svg)](https://github.com/Wabby-Wabbo/coding-master/actions/workflows/ci.yml)

面向 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 的编程工具聚合插件。
0.1.0 先把两件事跑通：**一个只读的本地编程工具注册表**，以及**一套以 `deepseek-claude-code-starter` 为基石的 DSH 原生工程指南**。

当前版本：`0.1.0` · 兼容 DSH `^0.3.0-rc.3` · MIT

仓库：[Wabby-Wabbo/coding-master](https://github.com/Wabby-Wabbo/coding-master)（公开）

## 这个版本提供什么

- **Coding Master 面板**：安装后出现在左侧边栏。按分组展示已登记的编程工具、本机探测结果、版本与可执行文件路径；支持搜索、分类筛选、重新扫描、复制安装提示和查看文档链接。
- **`coding_master` 代理工具**：让 DSH 里的代理按需检查工具注册表或加载指南，而不是把全部规则一次性塞进提示词。动作只有三个：`overview`、`refresh`、`guide`。
- **工程底座**：把上游脚手架里的 7 条规则与 9 份角色定义改写为 16 份 DSH 原生指南，并通过一段约 1,400 字符的系统提示注入核心原则。默认开启，可用 `injectFoundation: false` 关闭。
- **只读、受控的发现**：只解析已登记命令并运行其固定的版本参数（当前均为 `--version`），不安装、不升级、不启动任何编程代理。
- **中英双语界面与元数据**：面板、工具输出、插件管理器标题/描述、指南索引均提供中文与英文；指南正文沿用上游主语言，当前为中文。

## 已登记的工具

| 分类 | 工具（命令） |
|---|---|
| AI 编程代理 | Claude Code（`claude`）、OpenAI Codex CLI（`codex`）、Gemini CLI（`gemini`）、OpenCode（`opencode`）、Aider（`aider`） |
| 代码智能 | ripgrep（`rg`）、ast-grep（`ast-grep`）、RTK（`rtk`） |
| 交付工具链 | Git（`git`）、GitHub CLI（`gh`）、npm（`npm`）、pnpm（`pnpm`）、uv（`uv`） |

每个工具条目包含中英文说明、官方文档链接与安装提示。安装提示不会自动执行；部分工具只给出官方安装入口说明而非跨平台命令。

## 安装与启用

本目录本身就是一个 DSH bundle 包（`package.json` 声明 `dsh.bundle.patch` 与 `dsh.client`）。先获取仓库：

```powershell
git clone https://github.com/Wabby-Wabbo/coding-master.git
```

推荐通过插件管理器安装克隆下来的目录：

1. 在 DSH 的 **插件** 页使用添加本地插件的入口，选择克隆目录（当前工作副本是 `C:\dsh`）；或让代理调用 `plugin_manager` 的 `install_bundle`，`target` 设为该目录。
2. 确认安装结果中的 bundle 行已启用（详情页应显示标题 **Coding Master**、说明文字与原创 `</>` 图标）。
3. 打开或刷新 DSH Web GUI。左侧边栏会出现 **Coding Master** 图标，点击即可进入工具箱面板。
4. 新开一个 Session 最稳妥；也可以在当前会话直接尝试调用 `coding_master`。若当前界面尚未刷新出新工具或提示更新，请新开会话（DSH 会在下一次提示/工具同步时纳入热加载的 Host 插件）。

> 安装会让插件对当前 profile 全局生效。所有探测与 RPC 都留在本机，不需要 API Key，也不会读取或写入 `~/.claude`。

也可以使用仓库脚本完成自检与打包（不需要任何 npm 依赖）：

```powershell
node scripts/validate.mjs
node --test --test-isolation=none test/client.test.mjs test/config.test.mjs test/detector.test.mjs test/foundation-tool.test.mjs test/service-rpc.test.mjs
node scripts/build.mjs
```

`npm run check` / `npm test` / `npm run build` 已配置为上述命令的封装；在本工作区的受限 PowerShell 环境中，直接调用 `node` 可避开 `.ps1` 执行策略与嵌套测试进程限制。

在本机 DSH `0.3.0-rc.3` 上，这组命令得到 **13 tools / 16 guides 校验通过、28/28 测试通过**，并完成了实际安装、面板操作与 `coding_master` 调用验证。截图限制与完整证据见 [docs/VERIFICATION.md](docs/VERIFICATION.md)。

仓库配置了 GitHub Actions（[`.github/workflows/ci.yml`](.github/workflows/ci.yml)）：在 Ubuntu 与 Windows、Node.js 24 上执行 `npm run check`、构建、打包，并上传 `coding-master-0.1.0.tgz` 构建产物。实际运行记录见 [Actions](https://github.com/Wabby-Wabbo/coding-master/actions/workflows/ci.yml)。

## 使用

### 面板

进入 **Coding Master** 后：

- **工具箱**：查看总数、已发现、未发现、检查异常与指南数量五个指标；按名称、命令或说明搜索，并按分类筛选。每张卡片显示探测状态；未发现的工具会展示安装提示；已发现的工具会展示版本与可执行文件路径。
- **工程底座**：查看底座版本与“精简底座是否注入系统提示”的状态（16 份完整指南始终按需读取），从“规则”和“角色手册”列表中选择一份指南阅读全文。列表顺序与 `coding_master` 工具返回的 ID 一致。指南内的相对链接可直接跳到对应指南；窄屏下提供“更换指南”和读后焦点归位。
- **重新扫描**：触发一次新的探测；失败时保留上一次结果并在顶部提示。

探测结果默认缓存 60 秒。可通过 `coding_master` 的 `refresh` 或面板按钮强制刷新。

### 发布包

GitHub Release `v0.1.0` 提供 [coding-master-0.1.0.tgz](https://github.com/Wabby-Wabbo/coding-master/releases/download/v0.1.0/coding-master-0.1.0.tgz) 与 [build-manifest.json](https://github.com/Wabby-Wabbo/coding-master/releases/download/v0.1.0/build-manifest.json)（SHA-256 清单）。源码与变更记录分别见仓库的 `main` 分支与 [CHANGELOG.md](CHANGELOG.md)。

### 让代理使用

可以直接在对话中要求，例如：

```text
用 coding_master 看看本机有哪些 AI 编程代理，并加载 playbook-code-reviewer。
```

工具动作：

| 动作 | 参数 | 行为 |
|---|---|---|
| `overview` | 无 | 返回缓存的注册表摘要、各工具状态、上游来源与指南 ID 列表。 |
| `refresh` | 无 | 重新执行只读探测并更新缓存。 |
| `guide` | 无 `id` | 返回 16 份指南的索引（ID、英文标题、摘要）。 |
| `guide` | `id` | 返回指定指南全文；未知 ID 返回明确错误。 |

指南 ID：

- 规则：`rule-yagni`、`rule-code-quality`、`rule-security`、`rule-testing`、`rule-workflow`、`rule-performance`、`rule-patterns`
- 角色手册：`playbook-planner`、`playbook-architect`、`playbook-senior-dev`、`playbook-tdd-guide`、`playbook-code-reviewer`、`playbook-security-reviewer`、`playbook-build-error-resolver`、`playbook-doc-updater`、`playbook-rust-reviewer`

## 配置

`cordis.patch.yml` 只插入一行 `coding-master`，初始 `config: {}`。可选字段：

| 字段 | 默认值 | 范围 | 作用 |
|---|---|---|---|
| `injectFoundation` | `true` | 布尔值 | 是否把精简的工程底座段落加入系统提示。`false` 时工具与面板仍可用，指南仍可按需加载。 |
| `detectionTimeoutMs` | `3000` | 250–10000 的整数 | 单个工具版本探测的超时时间（毫秒）。 |
| `cacheTtlSeconds` | `60` | 0–3600 | 完成一次扫描后结果复用的秒数；`0` 表示每次非强制读取都会重新探测。 |

字段由 Host 入口手动校验，未知字段或越界值会让激活失败并给出明确原因。本版本没有 `Config` schema 导出，因此不会在插件详情页生成配置表单；需要在 profile 的补丁层覆盖该行 `config` 才能修改。

示例（覆盖已安装行）：

```yaml
- id: coding-master
  name: coding-master
  config:
    injectFoundation: false
    detectionTimeoutMs: 3000
    cacheTtlSeconds: 120
```

## 上游基石与改动

工程底座改编自 [YuhaoLin2005/deepseek-claude-code-starter](https://github.com/YuhaoLin2005/deepseek-claude-code-starter)，固定在上游提交 `051d8952dc7bb3f17b7d7af25d2bcc1be9049c94`（2026-12-18 获取）。上游采用 MIT 许可，Copyright (c) 2026 YuhaoLin2005。

这份“初步改写”做了以下取舍：

- **保留**：YAGNI 六阶阶梯、先规划后实现、架构权衡、分阶段工作流、TDD 红绿重构、审查与安全清单、构建排错、文档维护、Rust 审查，以及质量和性能规则。
- **去掉**：Claude Code 专属的 frontmatter、工具白名单、slash 命令、hooks、自动备份/自动 git 快照/重置指令、写死的 `deepseek-v4-*` 模型与上下文规格，以及“统一 80% 覆盖率”“任何情况都不可变”等绝对化要求。
- **改写**：全部指南改为 DSH 原生的按需读取模式（`coding_master` 的 `guide` 动作）；测试、覆盖率、不可变性与代码规模建议改为按风险、按项目约定取舍；快照、提交、推送等写操作只在明确授权后进行。
- **未复制**：上游的脚本、hooks、settings、斜杠命令、skills、模板与截图。因此本插件不会尝试套用 Claude Code 的配置格式，也不会污染它。

完整署名、MIT 许可全文与改动列表见 [starter/THIRD_PARTY_NOTICES.md](starter/THIRD_PARTY_NOTICES.md)。

## 边界

0.1.0 有意不包含：

- 自动安装、升级、登录或启动 Claude Code、Codex、Gemini CLI、OpenCode、Aider 等外部代理；
- 把任务委派给这些代理、编排它们并行工作，或解析它们的输出；
- 导入/同步 `~/.claude`、现有 MCP 配置、API Key 或其他工具凭据；
- 修改 DSH 的模型选择、权限审批、工具策略、Session 状态或 git 历史；
- 对远端执行主机进行探测（工具与面板反映的是运行此 DSH Host 的本机）；探测依赖执行环境的 PATH，本机 PATH 中的同名可执行文件会被以固定版本参数运行。

更详细的契约、安全边界与扩展方式见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)，后续方向见 [docs/ROADMAP.md](docs/ROADMAP.md)，本轮实际验证与限制见 [docs/VERIFICATION.md](docs/VERIFICATION.md)。

## 目录

```text
.
├── index.js                 # Host 入口：配置校验、服务、系统提示、工具、RPC
├── client.js                # Web 客户端：侧边栏入口、主面板、双语文案
├── lib/                     # 注册表、探测、底座加载、缓存服务、RPC、工具
├── starter/                 # 16 份改编指南、索引、底座提示、上游许可与说明
├── locale/                  # 插件管理器 en / zh 元数据
├── docs/                    # ARCHITECTURE.md、ROADMAP.md
├── scripts/                 # 无依赖的 validate / build 脚本
├── test/                    # 28 个 Node 内置测试
├── .github/                 # CI、Issue / PR 模板与 Dependabot
├── CONTRIBUTING.md          # 开发与提交约定
├── SECURITY.md              # 私下报告安全问题的说明
├── icon.svg                 # 原创图标
├── cordis.patch.yml         # DSH bundle 插入行
├── package-lock.json        # 锁定开发工具链（无运行时依赖）
└── package.json
```

## 参与贡献

欢迎提交 Issue 和 Pull Request。开发、测试与提交约定见 [CONTRIBUTING.md](CONTRIBUTING.md)；安全问题请不要公开开 Issue，按 [SECURITY.md](SECURITY.md) 私下报告。

## 许可

本项目代码采用 MIT 许可，见 [LICENSE](LICENSE)。`starter/` 中改编内容保留上游 MIT 版权与署名，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
