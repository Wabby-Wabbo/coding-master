# Contributing to Coding Master

感谢愿意改进 Coding Master。这个项目优先保持**小、可读、可验证**：一个 Host 入口、一个 Web 客户端模块、零运行时 npm 依赖，以及可离线运行的 Node 内置测试。

## 开发环境

- Node.js 24 或更新版本（当前验证环境为 Node.js 24）
- npm
- 运行或手工验证 Web 面板需要 DSH `0.3.0-rc.3` 或兼容版本

无需安装依赖即可检查与测试：

```powershell
npm run check
npm run build
npm pack --pack-destination dist --ignore-scripts
```

`npm run check` 会依次执行 `scripts/validate.mjs` 和全部 28 个测试。`npm run build` 会把运行时文件复制到 `dist/coding-master` 并写入带 SHA-256 的 `dist/build-manifest.json`。

## 提交流程

1. 先搜索现有 Issue；较大改动建议先开 Issue 说明问题、范围和验收方式。
2. 保持改动聚焦。不要顺带重构无关模块，也不要提交 `dist/`、压缩包、`external_pdfs/`、`pdf_text/` 或本地工具目录。
3. 更新测试、文档与 `CHANGELOG.md`；涉及界面时尽量附可复核的证据，并说明未验证项。
4. 运行 `npm run check` 与 `npm run build`，在 Pull Request 中写明实际结果。

## 修改约束

### 工具注册与发现

- 新工具登记在 `lib/registry.js`，包含唯一 id、分类、固定命令名、中英文说明、HTTPS 文档链接，以及安装命令或安装说明。
- 发现路径必须是只读的：只能解析已登记命令并运行静态版本参数（默认 `--version`）。不要把模型或浏览器提供的字符串放入命令、路径或 URL，不要增加自动安装、升级或启动行为。
- 更新 `lib/registry.js` 后，同步调整 `scripts/validate.mjs` 与 `test/foundation-tool.test.mjs` 中的工具数量断言；必要时补充发现逻辑测试。
- 文档链接与安装提示应来自官方来源，并在事实可能过期时写明“以官方文档为准”。

### 工程指南

- 新指南文件放在 `starter/rules/` 或 `starter/playbooks/`，并在 `starter/index.json` 注册唯一 id、kind、双语标题与摘要。
- 指南正文目前以中文为主；请保持可执行、不过度绝对化，不写死未经验证的模型、价格、覆盖率或性能数字。
- 改编上游 `deepseek-claude-code-starter` 文本时保留署名与 MIT 许可，并在 `starter/THIRD_PARTY_NOTICES.md` 说明实质性改动。
- 指南间的相对 Markdown 链接由 Web 面板解析为对应指南；新增链接后请手工点击一次，或补充测试。

### Web 客户端

- `client.js` 必须是自包含的动态模块，只从模块加载器 `require('react')`；不要导入 Harness Client 包。
- 样式只使用 DSH 主题 token（`--dsw-alias-*`），不要硬编码颜色；确保交互控件可用键盘到达、具备可读标签与焦点反馈。
- 客户端文案在 `DICTIONARIES` 中同时提供 `zh` 与 `en`；两边 key 必须一致。不要通过 DOM 操作修改自己组件之外的内容。
- 面板与 `coding_master` 工具都通过 `lib/service.js` 的同一份服务读取数据；不要在 UI 中复制缓存或探测逻辑。

### Host 与 RPC

- `/coding-master` RPC 只接受已定义的 `overview` 与 `guide` 请求，新增字段前先更新验证与测试。
- 不要在日志、错误信息或测试数据中写入真实凭据。RPC 由 DSH Connection 负责认证；不要绕过它直接注册匿名路由。
- 修改配置字段时，同时更新 `normalizeConfig`、README、`docs/ARCHITECTURE.md` 和测试。

## 提交信息

推荐使用 Conventional Commits 风格，例如 `feat: add a guide link resolver` 或 `fix: handle Windows command shims`。提交前确认没有包含无关工作区文件。

## 安全问题

不要通过公开 Issue 报告漏洞；请按 [SECURITY.md](SECURITY.md) 的私下报告方式处理。
