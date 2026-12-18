/** Static registry of the coding tools Coding Master knows how to inspect. */

export const PLUGIN_ID = 'coding-master'
export const RPC_CHANNEL = '/coding-master'

export const CATEGORIES = Object.freeze([
  Object.freeze({
    id: 'agents',
    name: Object.freeze({ en: 'AI coding agents', zh: 'AI 编程代理' }),
  }),
  Object.freeze({
    id: 'intelligence',
    name: Object.freeze({ en: 'Code intelligence', zh: '代码智能' }),
  }),
  Object.freeze({
    id: 'toolchain',
    name: Object.freeze({ en: 'Delivery toolchain', zh: '交付工具链' }),
  }),
])

export const TOOLS = Object.freeze([
  Object.freeze({
    id: 'claude-code',
    name: 'Claude Code',
    category: 'agents',
    description: Object.freeze({
      en: 'Terminal coding agent from Anthropic, and the original target of the upstream starter.',
      zh: 'Anthropic 的终端编程代理，也是上游脚手架最初面向的工具。',
    }),
    command: 'claude',
    docsUrl: 'https://code.claude.com/docs/en/overview',
    installCommand: 'npm install -g @anthropic-ai/claude-code',
  }),
  Object.freeze({
    id: 'codex-cli',
    name: 'OpenAI Codex CLI',
    category: 'agents',
    description: Object.freeze({
      en: 'Local coding agent from OpenAI that works in the terminal and IDE.',
      zh: 'OpenAI 的本地编程代理，可在终端与 IDE 中使用。',
    }),
    command: 'codex',
    docsUrl: 'https://github.com/openai/codex',
    installCommand: 'npm install -g @openai/codex',
  }),
  Object.freeze({
    id: 'gemini-cli',
    name: 'Gemini CLI',
    category: 'agents',
    description: Object.freeze({
      en: 'Open-source terminal AI agent from Google, built around Gemini models.',
      zh: 'Google 的开源终端 AI 代理，围绕 Gemini 模型构建。',
    }),
    command: 'gemini',
    docsUrl: 'https://github.com/google-gemini/gemini-cli',
    installCommand: 'npm install -g @google/gemini-cli',
  }),
  Object.freeze({
    id: 'opencode',
    name: 'OpenCode',
    category: 'agents',
    description: Object.freeze({
      en: 'Open-source coding agent with terminal, desktop, and web interfaces.',
      zh: '开源编程代理，提供终端、桌面端与 Web 界面。',
    }),
    command: 'opencode',
    docsUrl: 'https://opencode.ai/docs/',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Choose an official installer or standalone build for your platform from the docs.',
      zh: '请按官方文档选择适用于当前平台的安装脚本或独立构建。',
    }),
  }),
  Object.freeze({
    id: 'aider',
    name: 'Aider',
    category: 'agents',
    description: Object.freeze({
      en: 'Open-source AI pair programmer that edits code in your local Git repository.',
      zh: '开源 AI 结对编程工具，直接编辑本地 Git 仓库中的代码。',
    }),
    command: 'aider',
    docsUrl: 'https://aider.chat/docs/install.html',
    installCommand: 'python -m pip install aider-install\naider-install',
  }),
  Object.freeze({
    id: 'ripgrep',
    name: 'ripgrep',
    category: 'intelligence',
    description: Object.freeze({
      en: 'Recursive, fast code and text search that respects ignore files.',
      zh: '递归且高速的代码与文本搜索，自动遵循忽略文件。',
    }),
    command: 'rg',
    docsUrl: 'https://github.com/BurntSushi/ripgrep',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Install from your package manager or the official releases page.',
      zh: '请通过系统包管理器或官方 Releases 页面安装。',
    }),
  }),
  Object.freeze({
    id: 'ast-grep',
    name: 'ast-grep',
    category: 'intelligence',
    description: Object.freeze({
      en: 'Structural search and rewriting of code using syntax-tree patterns.',
      zh: '基于语法树模式进行结构化代码搜索与重写。',
    }),
    command: 'ast-grep',
    docsUrl: 'https://ast-grep.github.io/',
    installCommand: 'npm install -g @ast-grep/cli',
  }),
  Object.freeze({
    id: 'rtk',
    name: 'RTK',
    category: 'intelligence',
    description: Object.freeze({
      en: 'Output-compression proxy for coding agents, featured by the upstream starter.',
      zh: '面向编程代理的输出压缩代理，也是上游脚手架推荐的配套工具。',
    }),
    command: 'rtk',
    docsUrl: 'https://www.rtk-ai.app/',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Install only from the official rtk-ai source. A same-named crate on crates.io is unrelated.',
      zh: '只从 rtk-ai 官方来源安装；crates.io 上的同名 crate 并非同一项目。',
    }),
  }),
  Object.freeze({
    id: 'git',
    name: 'Git',
    category: 'toolchain',
    description: Object.freeze({
      en: 'Distributed version control, the baseline for safe, reviewable changes.',
      zh: '分布式版本控制，是安全、可审查变更的基础。',
    }),
    command: 'git',
    docsUrl: 'https://git-scm.com/downloads',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Install with your operating system package manager or the official installer.',
      zh: '请通过操作系统包管理器或官方安装程序安装。',
    }),
  }),
  Object.freeze({
    id: 'github-cli',
    name: 'GitHub CLI',
    category: 'toolchain',
    description: Object.freeze({
      en: 'Work with repositories, pull requests, issues, and Actions from the terminal.',
      zh: '在终端中处理仓库、拉取请求、Issue 与 Actions。',
    }),
    command: 'gh',
    docsUrl: 'https://cli.github.com/',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Follow the platform-specific installation instructions on cli.github.com.',
      zh: '请按 cli.github.com 上面向当前平台的安装说明操作。',
    }),
  }),
  Object.freeze({
    id: 'npm',
    name: 'npm',
    category: 'toolchain',
    description: Object.freeze({
      en: 'The JavaScript package manager bundled with Node.js.',
      zh: '随 Node.js 一同分发的 JavaScript 包管理器。',
    }),
    command: 'npm',
    docsUrl: 'https://docs.npmjs.com/cli/',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Install Node.js from nodejs.org if npm is unavailable.',
      zh: '若 npm 不可用，请先从 nodejs.org 安装 Node.js。',
    }),
  }),
  Object.freeze({
    id: 'pnpm',
    name: 'pnpm',
    category: 'toolchain',
    description: Object.freeze({
      en: 'Fast, disk-efficient package manager for JavaScript projects.',
      zh: '快速且节省磁盘空间的 JavaScript 包管理器。',
    }),
    command: 'pnpm',
    docsUrl: 'https://pnpm.io/installation',
    installCommand: 'npm install -g pnpm',
  }),
  Object.freeze({
    id: 'uv',
    name: 'uv',
    category: 'toolchain',
    description: Object.freeze({
      en: 'Fast Python package, project, and tool manager from Astral.',
      zh: 'Astral 推出的高速 Python 包、项目与工具管理器。',
    }),
    command: 'uv',
    docsUrl: 'https://docs.astral.sh/uv/',
    installCommand: null,
    installNote: Object.freeze({
      en: 'Use the official standalone installer or your package manager.',
      zh: '请使用官方独立安装脚本或系统包管理器安装。',
    }),
  }),
])

export const CATEGORY_IDS = Object.freeze(CATEGORIES.map(category => category.id))

/**
 * Look up one registry category by id.
 * @param {string} id category identifier
 * @returns {{id: string, name: {en: string, zh: string}} | undefined} the category
 */
export function getCategory(id) {
  return CATEGORIES.find(category => category.id === id)
}
