window.__ModuleLoader__.load({
  id: 'coding-master',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React

    const NS = 'coding-master'
    const PANEL_ID = 'coding-master'
    const CHANNEL = '/coding-master'

    const DICTIONARIES = {
      zh: {
        panel: 'Coding Master',
        eyebrow: '编程工具箱 · 工程底座',
        title: '把趁手的编程工具，收进一个工作台。',
        subtitle: '发现这台机器上可用的 AI 编程代理与命令行工具，再按需取用由 deepseek-claude-code-starter 改编的工程规则和角色手册。',
        scan: '重新扫描',
        scanning: '扫描中…',
        scanned: '上次扫描',
        'tab.toolbox': '工具箱',
        'tab.foundation': '工程底座',
        'tabs.label': 'Coding Master 视图',
        'metric.tracked': '已登记工具',
        'metric.detected': '本机已发现',
        'metric.missing': '尚未发现',
        'metric.errors': '检查异常',
        'metric.guides': '底座指南',
        'filter.label': '按分类筛选',
        'filter.all': '全部',
        'search.label': '搜索工具',
        'search.placeholder': '按工具名、命令或描述搜索',
        'status.detected': '已发现',
        'status.missing': '未发现',
        'status.error': '检查异常',
        'tool.command': '命令',
        'tool.version': '版本',
        'tool.path': '可执行文件',
        'tool.versionUnknown': '未报告',
        'tool.setup': '安装提示',
        'tool.error': '检查异常',
        'tool.copy': '复制安装命令',
        'tool.copied': '已复制',
        'tool.copyFailed': '复制失败',
        'tool.docs': '文档',
        'noResults.title': '没有匹配的工具。',
        'noResults.hint': '换一个关键词或分类试试。',
        'noResults.clear': '清除筛选',
        footnote: '只读探测：仅解析已登记命令并运行其固定版本参数，不安装、不升级、不启动代理。',
        'loading.title': '正在检查编程工具箱…',
        'loading.hint': '首次扫描会读取每个已登记 CLI 的版本参数。',
        'error.title': '无法加载 Coding Master。',
        'error.retry': '重试',
        'error.refresh': '刷新失败，正在显示上次结果。',
        'error.invalidRequest': '请求参数无效。',
        'error.cancelled': '请求已取消。',
        'error.guideNotFound': '未找到这份指南。',
        'error.internal': 'Host 处理请求时出错，请查看 DSH 日志或重试。',
        'error.requestFailed': '请求失败，请重试。',
        'error.unavailable': '无法连接 Coding Master Host，请确认插件已启用后重试。',
        'announce.scanDone': '扫描完成。',
        'announce.copyDone': '已复制安装命令：',
        'announce.copyFailed': '复制安装命令失败：',
        'announce.guideDone': '已加载指南：',
        'foundation.title': '需要时再加载的工程底座',
        'foundation.subtitle': '由 deepseek-claude-code-starter 改编为 DSH 原生指南：规则沉淀可复用的工程实践，角色手册把职责变成可执行的流程。',
        'foundation.versionLabel': '底座版本',
        'foundation.promptOn': '精简底座已注入系统提示',
        'foundation.promptOff': '精简底座未注入；指南仍可按需读取',
        'foundation.promptHint': '仅注入精简底座，16 份完整指南始终按需读取。',
        'foundation.rules': '规则',
        'foundation.playbooks': '角色手册',
        'foundation.selectTitle': '选择一份指南',
        'foundation.selectHint': '从列表中选择一条规则或角色手册，这里会显示全文。',
        'foundation.loading': '正在加载指南…',
        'foundation.error': '无法加载这份指南。',
        'foundation.retry': '重试',
        'foundation.kind.rule': '规则',
        'foundation.kind.playbook': '角色手册',
        'foundation.languageNote': '指南正文沿用上游脚手架的主语言，目前为中文。',
        'foundation.upstream': '上游',
        'foundation.changeGuide': '更换指南',
      },
      en: {
        panel: 'Coding Master',
        eyebrow: 'Coding toolbox · Engineering foundation',
        title: 'Your coding tools, in one working view.',
        subtitle: 'See which AI coding agents and command-line tools are available on this machine, then pull in the engineering rules and role playbooks adapted from deepseek-claude-code-starter.',
        scan: 'Rescan',
        scanning: 'Scanning…',
        scanned: 'Last scan',
        'tab.toolbox': 'Toolbox',
        'tab.foundation': 'Foundation',
        'tabs.label': 'Coding Master views',
        'metric.tracked': 'Tools registered',
        'metric.detected': 'Detected here',
        'metric.missing': 'Not detected',
        'metric.errors': 'Check errors',
        'metric.guides': 'Foundation guides',
        'filter.label': 'Filter by category',
        'filter.all': 'All',
        'search.label': 'Search tools',
        'search.placeholder': 'Search by tool, command, or description',
        'status.detected': 'Detected',
        'status.missing': 'Not detected',
        'status.error': 'Check failed',
        'tool.command': 'Command',
        'tool.version': 'Version',
        'tool.path': 'Executable',
        'tool.versionUnknown': 'Not reported',
        'tool.setup': 'Setup hint',
        'tool.error': 'Check error',
        'tool.copy': 'Copy setup',
        'tool.copied': 'Copied',
        'tool.copyFailed': 'Copy failed',
        'tool.docs': 'Docs',
        'noResults.title': 'No tools match this filter.',
        'noResults.hint': 'Try another search or category.',
        'noResults.clear': 'Clear filters',
        footnote: 'Read-only discovery: resolves registered commands and runs their fixed version flag only. Nothing is installed, upgraded, or launched.',
        'loading.title': 'Inspecting your coding toolbox…',
        'loading.hint': 'The first scan runs each registered CLI’s version flag.',
        'error.title': 'Could not load Coding Master.',
        'error.retry': 'Try again',
        'error.refresh': 'Refresh failed. Showing the last scan.',
        'error.invalidRequest': 'The request was not valid.',
        'error.cancelled': 'The request was cancelled.',
        'error.guideNotFound': 'That guide could not be found.',
        'error.internal': 'The Host could not complete the request. Check the DSH logs or try again.',
        'error.requestFailed': 'The request failed. Try again.',
        'error.unavailable': 'Could not reach the Coding Master Host. Check that the plugin is enabled, then try again.',
        'announce.scanDone': 'Scan complete.',
        'announce.copyDone': 'Copied setup command for ',
        'announce.copyFailed': 'Could not copy setup command for ',
        'announce.guideDone': 'Loaded guide: ',
        'foundation.title': 'A foundation you can load on demand',
        'foundation.subtitle': 'Adapted from deepseek-claude-code-starter for DSH. Rules distil durable practice; playbooks turn a role into an actionable workflow.',
        'foundation.versionLabel': 'Foundation pack',
        'foundation.promptOn': 'Compact foundation in system prompt',
        'foundation.promptOff': 'Compact foundation off; guides still available',
        'foundation.promptHint': 'Only the compact foundation is injected; all 16 full guides are always loaded on demand.',
        'foundation.rules': 'Rules',
        'foundation.playbooks': 'Playbooks',
        'foundation.selectTitle': 'Choose a guide',
        'foundation.selectHint': 'Pick a rule or playbook from the list to read it here.',
        'foundation.loading': 'Loading guide…',
        'foundation.error': 'Could not load this guide.',
        'foundation.retry': 'Try again',
        'foundation.kind.rule': 'Rule',
        'foundation.kind.playbook': 'Playbook',
        'foundation.languageNote': 'Guide text follows the upstream starter’s primary language and is currently in Chinese.',
        'foundation.upstream': 'Upstream',
        'foundation.changeGuide': 'Choose another guide',
      },
    }

    const CSS = `
.cm-page { box-sizing:border-box; width:100%; height:100%; overflow-y:auto; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); text-align:left; }
.cm-page *, .cm-page *::before, .cm-page *::after { box-sizing:border-box; }
.cm-shell { width:100%; max-width:1180px; margin:0 auto; padding:34px clamp(18px,4vw,44px) 56px; }
.cm-hero { display:flex; align-items:flex-start; justify-content:space-between; gap:20px; flex-wrap:wrap; }
.cm-hero-copy { min-width:0; flex:1 1 520px; }
.cm-brandline { display:flex; align-items:center; gap:12px; margin-bottom:16px; }
.cm-brand { width:42px; height:42px; border-radius:13px; display:inline-flex; align-items:center; justify-content:center; flex:none; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-brand-primary); }
.cm-eyebrow { color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.4; font-weight:650; letter-spacing:.14em; text-transform:uppercase; }
.cm-hero h1 { margin:0 0 10px; max-width:780px; font-size:clamp(27px,3.6vw,38px); line-height:1.17; letter-spacing:-.03em; font-weight:650; text-wrap:balance; }
.cm-subtitle { margin:0; max-width:780px; color:var(--dsw-alias-label-secondary); font-size:14px; line-height:1.65; }
.cm-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.cm-scan-time { color:var(--dsw-alias-label-secondary); font-size:12px; white-space:nowrap; }
.cm-button { display:inline-flex; align-items:center; justify-content:center; gap:7px; height:36px; padding:0 13px; border-radius:10px; border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; font-weight:550; line-height:1; cursor:pointer; white-space:nowrap; }
.cm-button:disabled { cursor:default; opacity:.62; }
.cm-button-accent { background:var(--dsw-alias-brand-primary); border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-bg-base); }
.cm-button:focus-visible, .cm-tab:focus-visible, .cm-chip:focus-visible, .cm-mini:focus-visible, .cm-guide-button:focus-visible, .cm-page a:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.cm-spinner { display:inline-block; width:14px; height:14px; flex:none; border-radius:50%; border:2px solid currentColor; border-right-color:transparent; animation:cm-spin .8s linear infinite; }
@keyframes cm-spin { to { transform:rotate(360deg); } }
.cm-metrics { display:grid; grid-template-columns:repeat(auto-fit,minmax(132px,1fr)); gap:10px; margin-top:24px; }
.cm-metric { min-width:0; padding:14px 16px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.cm-metric-value { font-size:25px; line-height:1.1; font-weight:650; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
.cm-metric-label { margin-top:5px; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:1.4; }
.cm-tone-ok .cm-metric-value { color:var(--dsw-alias-state-success-primary); }
.cm-tone-missing .cm-metric-value { color:var(--dsw-alias-state-warn-primary); }
.cm-tone-error .cm-metric-value { color:var(--dsw-alias-state-error-primary); }
.cm-banner { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-top:18px; padding:10px 12px; border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,var(--dsw-alias-border-l1)); border-radius:10px; background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-state-error-primary); font-size:12.5px; line-height:1.5; }
.cm-banner-text { min-width:0; overflow-wrap:anywhere; }
.cm-tabs { display:flex; gap:4px; margin-top:26px; border-bottom:1px solid var(--dsw-alias-border-l1); }
.cm-tab { appearance:none; border:0; border-bottom:2px solid transparent; margin-bottom:-1px; border-radius:8px 8px 0 0; padding:10px 14px 9px; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:13px; font-weight:550; cursor:pointer; white-space:nowrap; }
.cm-tab[aria-pressed="true"] { color:var(--dsw-alias-label-primary); border-bottom-color:var(--dsw-alias-brand-primary); }
.cm-panel { padding-top:20px; }
.cm-toolbar { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
.cm-search { display:block; flex:1 1 230px; min-width:180px; max-width:360px; }
.cm-search input { width:100%; height:36px; padding:0 12px; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; outline:none; }
.cm-search input::placeholder { color:var(--dsw-alias-label-secondary); opacity:.82; }
.cm-search input:focus { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent); }
.cm-search input:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.cm-sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
.cm-chips { display:flex; align-items:center; flex-wrap:wrap; gap:6px; min-width:0; }
.cm-chip { display:inline-flex; align-items:center; height:30px; padding:0 11px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:12px; line-height:1; cursor:pointer; white-space:nowrap; }
.cm-chip[aria-pressed="true"] { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-2); border-color:var(--dsw-alias-border-l2); }
.cm-chip-count { margin-left:5px; opacity:.78; font-variant-numeric:tabular-nums; }
.cm-group { margin-top:24px; }
.cm-group-title { display:flex; align-items:baseline; gap:8px; margin:0 0 10px; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:650; letter-spacing:.05em; line-height:1.5; text-transform:uppercase; }
.cm-group-count { font-size:11px; font-weight:500; letter-spacing:0; opacity:.8; }
.cm-cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr)); gap:12px; align-items:stretch; }
.cm-card { display:flex; flex-direction:column; gap:10px; min-width:0; height:100%; padding:16px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.cm-card-head { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
.cm-card-title { margin:0; min-width:0; font-size:15px; font-weight:600; line-height:1.4; overflow-wrap:anywhere; }
.cm-pill { display:inline-flex; align-items:center; gap:5px; flex:none; padding:3px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.35; white-space:nowrap; }
.cm-dot { display:inline-block; width:6px; height:6px; flex:none; border-radius:50%; background:var(--dsw-alias-state-idle-primary); }
.cm-pill-ok { color:var(--dsw-alias-state-success-primary); border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 30%,var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,var(--dsw-alias-bg-layer-1)); }
.cm-pill-ok .cm-dot { background:var(--dsw-alias-state-success-primary); }
.cm-pill-error { color:var(--dsw-alias-state-error-primary); border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1)); }
.cm-pill-error .cm-dot { background:var(--dsw-alias-state-error-primary); }
.cm-desc { margin:0; color:var(--dsw-alias-label-secondary); font-size:12.5px; line-height:1.6; }
.cm-meta { display:grid; grid-template-columns:max-content minmax(0,1fr); gap:4px 10px; margin:0; font-size:12px; line-height:1.55; }
.cm-meta dt { color:var(--dsw-alias-label-secondary); opacity:.95; }
.cm-meta dd { margin:0; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.cm-meta dd.cm-meta-path { overflow:visible; text-overflow:clip; white-space:normal; overflow-wrap:anywhere; }
.cm-code { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace; font-size:.93em; }
.cm-setup { display:flex; flex-direction:column; gap:7px; min-width:0; margin-top:auto; padding:10px 12px; border-radius:10px; background:var(--dsw-alias-bg-layer-2); }
.cm-setup-label { color:var(--dsw-alias-label-secondary); font-size:11px; font-weight:600; line-height:1.4; }
.cm-setup-code { margin:0; white-space:pre-wrap; overflow-wrap:anywhere; font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace; font-size:11.5px; line-height:1.6; color:var(--dsw-alias-label-primary); }
.cm-install-note { margin:0; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:1.55; }
.cm-card-actions { display:flex; align-items:center; flex-wrap:wrap; gap:10px; min-height:26px; }
.cm-card > .cm-card-actions { margin-top:auto; }
.cm-link { display:inline-flex; align-items:center; gap:3px; color:var(--dsw-alias-brand-primary); font-size:12px; font-weight:550; line-height:1.5; text-decoration:none; }
.cm-mini { display:inline-flex; align-items:center; height:26px; padding:0 9px; border:1px solid var(--dsw-alias-border-l2); border-radius:7px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; font-size:11.5px; line-height:1; cursor:pointer; white-space:nowrap; }
.cm-error-text { margin:0; color:var(--dsw-alias-state-error-primary); font-size:12px; line-height:1.6; overflow-wrap:anywhere; }
.cm-empty { margin-top:22px; padding:36px 20px; text-align:center; border:1px dashed var(--dsw-alias-border-l2); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.cm-empty h3 { margin:0 0 6px; font-size:15px; font-weight:600; }
.cm-empty p { margin:0 0 14px; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:1.6; }
.cm-state { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; min-height:300px; margin-top:24px; padding:32px 20px; text-align:center; border:1px solid var(--dsw-alias-border-l1); border-radius:16px; background:var(--dsw-alias-bg-layer-1); }
.cm-state .cm-spinner { width:22px; height:22px; border-width:2.5px; color:var(--dsw-alias-brand-primary); }
.cm-state h2 { margin:4px 0 0; font-size:16px; font-weight:600; line-height:1.4; }
.cm-state p { margin:0; max-width:540px; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:1.6; }
.cm-state .cm-error-text { max-width:640px; }
.cm-state .cm-button { margin-top:6px; }
.cm-footnote { display:flex; align-items:flex-start; gap:8px; margin:26px 0 0; padding-top:16px; border-top:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:1.65; }
.cm-footnote-dot { width:6px; height:6px; flex:none; margin-top:6px; border-radius:50%; background:var(--dsw-alias-state-success-primary); }
.cm-foundation-intro { max-width:780px; margin-bottom:18px; }
.cm-foundation-intro h2 { margin:0 0 6px; font-size:22px; font-weight:650; line-height:1.3; letter-spacing:-.02em; }
.cm-foundation-intro p { margin:0; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:1.65; }
.cm-foundation-grid { display:grid; grid-template-columns:minmax(220px,286px) minmax(0,1fr); gap:16px; align-items:start; }
.cm-foundation-side { min-width:0; padding:16px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.cm-side-kicker { color:var(--dsw-alias-label-secondary); font-size:10.5px; font-weight:650; letter-spacing:.08em; line-height:1.4; text-transform:uppercase; }
.cm-side-version { margin-top:3px; font-size:24px; font-weight:650; line-height:1.2; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
.cm-foundation-meta { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
.cm-badge { display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.4; }
.cm-badge-active { color:var(--dsw-alias-state-success-primary); border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 30%,var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,var(--dsw-alias-bg-layer-1)); }
.cm-badge-active .cm-dot { background:var(--dsw-alias-state-success-primary); }
.cm-side-note { margin:10px 0 0; color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:1.65; }
.cm-upstream { padding-top:12px; margin-top:16px; border-top:1px solid var(--dsw-alias-border-l1); overflow-wrap:anywhere; }
.cm-guide-group { margin-top:16px; }
.cm-guide-group-title { margin:0 0 6px; color:var(--dsw-alias-label-secondary); font-size:11px; font-weight:650; letter-spacing:.08em; line-height:1.4; text-transform:uppercase; }
.cm-guide-list { display:flex; flex-direction:column; gap:2px; }
.cm-guide-button { display:block; width:100%; padding:8px 10px; border:1px solid transparent; border-radius:9px; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:12.5px; line-height:1.45; text-align:left; cursor:pointer; }
.cm-guide-button[aria-pressed="true"] { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-2); border-color:var(--dsw-alias-border-l2); font-weight:600; }
.cm-guide-panel { min-width:0; min-height:440px; padding:24px clamp(16px,3vw,28px); border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.cm-guide-head { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; }
.cm-guide-change { margin-left:auto; }
.cm-guide-kind { display:inline-flex; padding:3px 7px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:10px; font-weight:650; letter-spacing:.07em; line-height:1.4; text-transform:uppercase; }
.cm-guide-id { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace; font-size:11px; color:var(--dsw-alias-label-secondary); }
.cm-guide-title { margin:0 0 8px; font-size:24px; font-weight:650; line-height:1.28; letter-spacing:-.02em; text-wrap:balance; }
.cm-guide-summary { margin:0; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:1.65; }
.cm-guide-rule { height:1px; margin:20px 0 18px; border:0; background:var(--dsw-alias-border-l1); }
.cm-guide-placeholder { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; min-height:390px; text-align:center; color:var(--dsw-alias-label-secondary); }
.cm-guide-placeholder h3 { margin:0; color:var(--dsw-alias-label-primary); font-size:16px; font-weight:600; }
.cm-guide-placeholder p { max-width:460px; margin:0; font-size:13px; line-height:1.65; }
.cm-guide-placeholder .cm-error-text { max-width:100%; }
.cm-md { min-width:0; overflow-wrap:anywhere; }
.cm-md > :first-child { margin-top:0; }
.cm-md h1 { margin:26px 0 8px; font-size:21px; font-weight:650; line-height:1.35; letter-spacing:-.01em; }
.cm-md h2 { margin:26px 0 8px; font-size:17px; font-weight:650; line-height:1.4; }
.cm-md h3 { margin:20px 0 6px; font-size:14px; font-weight:650; line-height:1.45; }
.cm-md h4 { margin:16px 0 5px; font-size:13px; font-weight:650; line-height:1.45; }
.cm-md p { margin:10px 0; font-size:13px; line-height:1.75; }
.cm-md ul, .cm-md ol { margin:8px 0 12px; padding-left:22px; font-size:13px; line-height:1.7; }
.cm-md li + li { margin-top:5px; }
.cm-md li > ul, .cm-md li > ol { margin:4px 0 0; }
.cm-md code { padding:1px 5px; border:1px solid var(--dsw-alias-border-l1); border-radius:5px; background:var(--dsw-alias-bg-layer-2); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace; font-size:.9em; }
.cm-md pre { margin:12px 0; padding:12px 14px; overflow-x:auto; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-2); }
.cm-md pre code { padding:0; border:0; border-radius:0; background:transparent; font-size:12px; line-height:1.65; }
.cm-md strong { font-weight:650; }
.cm-md a { color:var(--dsw-alias-brand-primary); text-underline-offset:2px; }
.cm-md hr { height:1px; margin:20px 0; border:0; background:var(--dsw-alias-border-l1); }
.cm-table-wrap { margin:12px 0; overflow-x:auto; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; }
.cm-md table { width:100%; border-collapse:collapse; font-size:12px; line-height:1.6; }
.cm-md th { padding:8px 10px; border-bottom:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); font-weight:600; text-align:left; vertical-align:top; }
.cm-md td { padding:8px 10px; border-bottom:1px solid var(--dsw-alias-border-l1); vertical-align:top; }
.cm-md tr:last-child td { border-bottom:0; }
@media (hover:hover) {
  .cm-button:not(:disabled):hover { filter:brightness(1.04); }
  .cm-tab:not([aria-pressed="true"]):hover, .cm-chip:not([aria-pressed="true"]):hover { color:var(--dsw-alias-label-primary); }
  .cm-chip:not([aria-pressed="true"]):hover { border-color:var(--dsw-alias-border-l2); }
  .cm-link:hover { text-decoration:underline; }
  .cm-mini:hover, .cm-guide-button:hover { background:var(--dsw-alias-bg-layer-2); }
  .cm-guide-button:hover { color:var(--dsw-alias-label-primary); }
  .cm-card:hover { border-color:var(--dsw-alias-border-l2); }
}
@media (max-width:840px) {
  .cm-foundation-grid { grid-template-columns:minmax(0,1fr); }
  .cm-guide-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
  .cm-guide-panel { min-height:320px; }
  .cm-guide-placeholder { min-height:260px; }
}
@media (max-width:560px) {
  .cm-shell { padding-top:24px; }
  .cm-hero { gap:14px; }
  .cm-hero h1 { font-size:28px; }
  .cm-actions { width:100%; justify-content:space-between; }
  .cm-tabs { overflow-x:auto; }
  .cm-guide-list { grid-template-columns:minmax(0,1fr); }
  .cm-guide-panel { padding:18px 15px; }
  .cm-guide-title { font-size:21px; }
  .cm-state { min-height:250px; padding:26px 16px; }
}
@media (prefers-reduced-motion:reduce) {
  .cm-spinner { animation:none; border-right-color:currentColor; opacity:.65; }
}
`

    function cc(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    function localized(value, isZh) {
      if (typeof value === 'string') return value
      if (value !== null && typeof value === 'object') {
        return String(isZh ? (value.zh ?? value.en ?? '') : (value.en ?? value.zh ?? ''))
      }
      return ''
    }

    function formatTime(iso, localeId) {
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return ''
      try {
        return new Intl.DateTimeFormat(localeId || undefined, {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(date)
      } catch {
        return ''
      }
    }

    function makeUiError(message) {
      const error = new Error(message)
      error.userFacing = true
      return error
    }

    function requestErrorMessage(result, t) {
      const code = result && result.error && typeof result.error.code === 'string' ? result.error.code : ''
      if (code === 'coding-master/invalid_request') return t('error.invalidRequest')
      if (code === 'coding-master/cancelled') return t('error.cancelled')
      if (code === 'coding-master/guide_not_found') return t('error.guideNotFound')
      if (code === 'coding-master/internal') return t('error.internal')
      return t('error.requestFailed')
    }

    function resolveGuideLink(guides, currentFile, href) {
      if (typeof href !== 'string' || typeof currentFile !== 'string' || !Array.isArray(guides)) return null
      if (href.startsWith('#') || href.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(href)) return null
      const clean = href.split('#')[0].split('?')[0]
      if (!clean.endsWith('.md')) return null
      const stack = []
      for (const part of [...currentFile.split('/').slice(0, -1), ...clean.split('/')]) {
        if (!part || part === '.') continue
        if (part === '..') {
          if (stack.length === 0) return null
          stack.pop()
        } else {
          stack.push(part)
        }
      }
      const targetFile = stack.join('/')
      return guides.find(guide => guide.file === targetFile) || null
    }

    function BrandGlyph({ size = 20, slashOpacity = 0.62 }) {
      return h('svg', {
        viewBox: '0 0 36 36', width: size, height: size,
        'aria-hidden': 'true', focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
      h('path', { d: 'M13.2 10.5 6.8 18l6.4 7.5', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { d: 'M22.8 10.5 29.2 18l-6.4 7.5', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { d: 'm21 8.9-6 18.2', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', opacity: slashOpacity }),
      )
    }

    function CodingMasterIcon({ size = 20 }) {
      return h(BrandGlyph, { size: typeof size === 'number' && size > 0 ? size : 20 })
    }

    function RefreshGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
      h('path', {
        d: 'M13.1 8a5.1 5.1 0 1 1-1.5-3.6M13.1 3.2v3h-3',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.45, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function Metric({ value, label, tone }) {
      return h('div', { className: cc('cm-metric', tone ? `cm-tone-${tone}` : '') },
        h('div', { className: 'cm-metric-value' }, String(value)),
        h('div', { className: 'cm-metric-label' }, label),
      )
    }

    function StatusPill({ label, tone }) {
      return h('span', { className: cc('cm-pill', tone === 'ok' && 'cm-pill-ok', tone === 'error' && 'cm-pill-error') },
        h('span', { className: 'cm-dot', 'aria-hidden': 'true' }),
        h('span', null, label),
      )
    }

    function inlineNodes(text, keyPrefix, options = {}) {
      const result = []
      const token = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^\s)]+\))/g
      let last = 0
      let match
      let index = 0
      while ((match = token.exec(text)) !== null) {
        if (match.index > last) result.push(text.slice(last, match.index))
        const raw = match[0]
        const key = `${keyPrefix}-${index}`
        if (raw.startsWith('`')) {
          result.push(h('code', { key }, raw.slice(1, -1)))
        } else if (raw.startsWith('**')) {
          result.push(h('strong', { key }, raw.slice(2, -2)))
        } else {
          const link = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
          const label = link[1]
          const href = link[2]
          if (/^https?:\/\//i.test(href)) {
            result.push(h('a', { key, href, target: '_blank', rel: 'noreferrer noopener' }, label))
          } else {
            const targetGuide = resolveGuideLink(options.guides, options.currentFile, href)
            if (targetGuide !== null && typeof options.onGuideLink === 'function') {
              result.push(h('a', {
                key, href: `#${targetGuide.id}`,
                onClick: (event) => {
                  if (event && typeof event.preventDefault === 'function') event.preventDefault()
                  options.onGuideLink(targetGuide.id)
                },
              }, label))
            } else {
              result.push(label)
            }
          }
        }
        last = match.index + raw.length
        index += 1
      }
      if (last < text.length) result.push(text.slice(last))
      return result
    }

    function renderMarkdown(source, options = {}) {
      const lines = String(source ?? '').replace(/\r\n?/g, '\n').split('\n')
      const blocks = []
      let index = 0
      let key = 0
      const inline = (text, keyPrefix) => inlineNodes(text, keyPrefix, options)
      const isTableLine = line => line.trim().startsWith('|')
      const isBlockStart = line =>
        /^```/.test(line)
        || /^#{1,4}\s+/.test(line)
        || /^\s*[-*]\s+/.test(line)
        || /^\s*\d+\.\s+/.test(line)
        || /^---+$/.test(line.trim())
        || isTableLine(line)

      while (index < lines.length) {
        const line = lines[index]
        if (line.trim() === '') {
          index += 1
          continue
        }
        if (/^```/.test(line)) {
          index += 1
          const code = []
          while (index < lines.length && !/^```/.test(lines[index])) {
            code.push(lines[index])
            index += 1
          }
          if (index < lines.length) index += 1
          blocks.push(h('pre', { key: `b${key++}` }, h('code', null, code.join('\n'))))
          continue
        }
        const heading = line.match(/^(#{1,4})\s+(.*)$/)
        if (heading !== null) {
          const level = Math.min(heading[1].length, 4)
          blocks.push(h(`h${level}`, { key: `b${key++}` }, ...inline(heading[2], `h${key}`)))
          index += 1
          continue
        }
        if (/^---+$/.test(line.trim())) {
          blocks.push(h('hr', { key: `b${key++}` }))
          index += 1
          continue
        }
        if (isTableLine(line)) {
          const tableLines = []
          while (index < lines.length && isTableLine(lines[index])) {
            tableLines.push(lines[index].trim())
            index += 1
          }
          const splitRow = row => row.replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim())
          const rows = tableLines.map(splitRow)
          if (rows.length > 1 && rows[1].every(cell => /^:?-{3,}:?$/.test(cell))) rows.splice(1, 1)
          const head = rows[0] ?? []
          const body = rows.slice(1)
          blocks.push(h('div', { key: `b${key++}`, className: 'cm-table-wrap' },
            h('table', null,
              h('thead', null, h('tr', null, head.map((cell, column) =>
                h('th', { key: `th${column}`, scope: 'col' }, ...inline(cell, `th${key}-${column}`))))),
              body.length === 0 ? null : h('tbody', null, body.map((row, rowIndex) =>
                h('tr', { key: `tr${rowIndex}` }, row.map((cell, column) =>
                  h('td', { key: `td${column}` }, ...inline(cell, `td${key}-${rowIndex}-${column}`)))))),
            )))
          continue
        }
        if (/^\s*[-*]\s+/.test(line)) {
          const baseIndent = line.length - line.trimStart().length
          const items = []
          while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
            const rawLine = lines[index]
            const indent = rawLine.length - rawLine.trimStart().length
            const content = rawLine.replace(/^\s*[-*]\s+/, '')
            if (indent >= baseIndent + 2 && items.length > 0) {
              items[items.length - 1].children.push(content)
            } else {
              items.push({ content, children: [] })
            }
            index += 1
          }
          const listKey = key++
          blocks.push(h('ul', { key: `b${listKey}` }, items.map((item, itemIndex) =>
            h('li', { key: `li${listKey}-${itemIndex}` },
              ...inline(item.content, `li${listKey}-${itemIndex}`),
              item.children.length === 0 ? null : h('ul', { key: `nested${listKey}-${itemIndex}` },
                item.children.map((child, childIndex) => h('li', {
                  key: `li${listKey}-${itemIndex}-${childIndex}`,
                }, ...inline(child, `li${listKey}-${itemIndex}-${childIndex}`)))),
            ))))
          continue
        }
        if (/^\s*\d+\.\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
            const content = lines[index].replace(/^\s*\d+\.\s+/, '')
            items.push(h('li', { key: `li${index}` }, ...inline(content, `li${index}`)))
            index += 1
          }
          blocks.push(h('ol', { key: `b${key++}` }, items))
          continue
        }
        const paragraph = []
        while (index < lines.length && lines[index].trim() !== '' && !isBlockStart(lines[index])) {
          paragraph.push(lines[index].trim())
          index += 1
        }
        if (paragraph.length > 0) {
          blocks.push(h('p', { key: `b${key++}` }, ...inline(paragraph.join(' '), `p${key}`)))
        } else {
          index += 1
        }
      }
      return blocks
    }

    function MarkdownView({ source, guides, currentFile, onGuideLink }) {
      return h('div', { className: 'cm-md' }, ...renderMarkdown(source, { guides, currentFile, onGuideLink }))
    }

    function stripLeadingH1(markdown) {
      return String(markdown ?? '').replace(/^\s*#\s+[^\n]*\n+/, '')
    }

    function ToolCard({ tool, isZh, t, copied, copyFailedId, onCopy, canCopy }) {
      const status = tool.status
      const tone = status === 'detected' ? 'ok' : status === 'missing' ? 'idle' : 'error'
      const label = t(status === 'detected' ? 'status.detected' : status === 'missing' ? 'status.missing' : 'status.error')
      const description = localized(tool.description, isZh)
      const copyLabel = copied === tool.id ? t('tool.copied') : copyFailedId === tool.id ? t('tool.copyFailed') : t('tool.copy')
      const docs = h('a', {
        className: 'cm-link', href: tool.docsUrl, target: '_blank', rel: 'noreferrer noopener',
        'aria-label': `${tool.name} — ${t('tool.docs')}`,
      },
        t('tool.docs'), h('span', { 'aria-hidden': 'true' }, ' ↗'))

      let detail
      if (status === 'detected') {
        detail = h(React.Fragment, null,
          h('dl', { className: 'cm-meta' },
            h('dt', null, t('tool.command')), h('dd', null, h('code', { className: 'cm-code' }, tool.command)),
            h('dt', null, t('tool.version')), h('dd', null, tool.version || t('tool.versionUnknown')),
            tool.executable ? h(React.Fragment, null,
              h('dt', null, t('tool.path')), h('dd', { title: tool.executable, className: 'cm-meta-path' }, tool.executable)) : null,
          ),
          h('div', { className: 'cm-card-actions' }, docs),
        )
      } else if (status === 'missing') {
        detail = h('div', { className: 'cm-setup' },
          h('div', { className: 'cm-setup-label' }, t('tool.setup')),
          tool.installCommand
            ? h('pre', { className: 'cm-setup-code' }, tool.installCommand)
            : h('p', { className: 'cm-install-note' }, localized(tool.installNote, isZh) || t('tool.versionUnknown')),
          h('div', { className: 'cm-card-actions' },
            canCopy && tool.installCommand
              ? h('button', {
                  type: 'button', className: 'cm-mini',
                  'aria-label': `${tool.name} — ${copyLabel}`,
                  onClick: () => onCopy(tool.id, tool.installCommand),
                }, copyLabel)
              : null,
            docs,
          ),
        )
      } else {
        detail = h(React.Fragment, null,
          h('dl', { className: 'cm-meta' },
            h('dt', null, t('tool.command')), h('dd', null, h('code', { className: 'cm-code' }, tool.command)),
            tool.executable ? h(React.Fragment, null,
              h('dt', null, t('tool.path')), h('dd', { title: tool.executable, className: 'cm-meta-path' }, tool.executable)) : null,
          ),
          h('div', { className: 'cm-setup' },
            h('div', { className: 'cm-setup-label' }, t('tool.error')),
            h('p', { className: 'cm-error-text' }, tool.error || t('tool.error')),
            h('div', { className: 'cm-card-actions' }, docs),
          ),
        )
      }

      return h('article', { className: 'cm-card', 'data-tool': tool.id },
        h('div', { className: 'cm-card-head' },
          h('h3', { className: 'cm-card-title' }, tool.name),
          h(StatusPill, { label, tone }),
        ),
        h('p', { className: 'cm-desc' }, description),
        detail,
      )
    }

    function CodingMasterPage({ ctx, t }) {
      const subscribeLocale = useCallback(callback => ctx.locale.subscribe(callback), [ctx])
      const getLocaleSnapshot = useCallback(() => ctx.locale.getSnapshot(), [ctx])
      const localeSnap = useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getLocaleSnapshot)
      const localeId = String(localeSnap?.active ?? 'en')
      const isZh = localeId.toLowerCase().startsWith('zh')
      const [tab, setTab] = useState('toolbox')
      const [data, setData] = useState(null)
      const [error, setError] = useState(null)
      const [busy, setBusy] = useState(false)
      const [filter, setFilter] = useState('all')
      const [search, setSearch] = useState('')
      const [guideId, setGuideId] = useState(null)
      const [guide, setGuide] = useState({ id: null, status: 'idle', content: null, error: null })
      const [guideAttempt, setGuideAttempt] = useState(0)
      const [copied, setCopied] = useState(null)
      const [copyFailedId, setCopyFailedId] = useState(null)
      const overviewAbort = useRef(null)
      const overviewSeq = useRef(0)
      const guideAbort = useRef(null)
      const copyTimer = useRef(null)
      const guidePanelRef = useRef(null)
      const guideHeadingRef = useRef(null)
      const guideListRef = useRef(null)
      const focusGuideAfterLoad = useRef(false)

      const load = useCallback((refresh) => {
        overviewSeq.current += 1
        const seq = overviewSeq.current
        if (overviewAbort.current) overviewAbort.current.abort()
        const controller = new AbortController()
        overviewAbort.current = controller
        setBusy(true)
        setError(null)
        Promise.resolve()
          .then(() => ctx.connection.rpc.call(CHANNEL, 'overview', { refresh }, controller.signal))
          .then((result) => {
            if (seq !== overviewSeq.current) return
            if (!result || result.ok !== true) {
              throw makeUiError(requestErrorMessage(result, t))
            }
            setData(result.value)
            setBusy(false)
          })
          .catch((caught) => {
            if (seq !== overviewSeq.current || controller.signal.aborted) return
            setBusy(false)
            setError(caught && caught.userFacing ? caught.message : t('error.unavailable'))
          })
      }, [ctx, t])

      useEffect(() => {
        load(false)
        return () => {
          overviewSeq.current += 1
          if (overviewAbort.current) overviewAbort.current.abort()
          if (guideAbort.current) guideAbort.current.abort()
          if (copyTimer.current) clearTimeout(copyTimer.current)
        }
      }, [load])

      useEffect(() => {
        if (tab !== 'foundation' || guideId !== null || data === null) return
        const first = data.foundation.guides[0]
        if (first) setGuideId(first.id)
      }, [tab, guideId, data])

      useEffect(() => {
        if (guideId === null) return undefined
        if (guideAbort.current) guideAbort.current.abort()
        const controller = new AbortController()
        guideAbort.current = controller
        setGuide({ id: guideId, status: 'loading', content: null, error: null })
        Promise.resolve()
          .then(() => ctx.connection.rpc.call(CHANNEL, 'guide', { id: guideId }, controller.signal))
          .then((result) => {
            if (controller.signal.aborted) return
            if (!result || result.ok !== true) {
              throw makeUiError(requestErrorMessage(result, t))
            }
            setGuide({ id: guideId, status: 'ready', content: result.value, error: null })
          })
          .catch((caught) => {
            if (controller.signal.aborted) return
            setGuide({
              id: guideId, status: 'error', content: null,
              error: caught && caught.userFacing ? caught.message : t('error.unavailable'),
            })
          })
        return () => controller.abort()
      }, [ctx, t, guideId, guideAttempt])

      useEffect(() => {
        if (!focusGuideAfterLoad.current || guide.status !== 'ready' || guide.id !== guideId) return
        focusGuideAfterLoad.current = false
        const heading = guideHeadingRef.current
        if (heading && typeof heading.focus === 'function') heading.focus({ preventScroll: true })
      }, [guide, guideId])

      const handleCopy = useCallback((id, text) => {
        const finish = (ok) => {
          if (ok) {
            setCopied(id)
            setCopyFailedId(null)
          } else {
            setCopied(null)
            setCopyFailedId(id)
          }
          if (copyTimer.current) clearTimeout(copyTimer.current)
          copyTimer.current = setTimeout(() => {
            setCopied(null)
            setCopyFailedId(null)
            copyTimer.current = null
          }, 1800)
        }
        if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
          finish(false)
          return
        }
        navigator.clipboard.writeText(text).then(() => finish(true), () => finish(false))
      }, [])

      const scrollToGuidePanel = () => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
        if (!window.matchMedia('(max-width: 840px)').matches) return
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        window.requestAnimationFrame(() => {
          if (guidePanelRef.current && typeof guidePanelRef.current.scrollIntoView === 'function') {
            guidePanelRef.current.scrollIntoView({ block: 'start', behavior })
          }
        })
      }

      const chooseGuide = (id) => {
        if (id === guideId && guide.status === 'ready') {
          focusGuideAfterLoad.current = false
          const heading = guideHeadingRef.current
          if (heading && typeof heading.focus === 'function') heading.focus({ preventScroll: true })
          scrollToGuidePanel()
          return
        }
        focusGuideAfterLoad.current = true
        setGuideId(id)
        if (id === guideId && guide.status === 'error') setGuideAttempt(value => value + 1)
        scrollToGuidePanel()
      }

      const focusGuidePicker = () => {
        const root = guideListRef.current
        if (!root || typeof root.querySelector !== 'function') return
        const active = root.querySelector('button[aria-pressed="true"]') || root.querySelector('button')
        if (!active) return
        const behavior = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        if (typeof active.scrollIntoView === 'function') active.scrollIntoView({ block: 'center', behavior })
        if (typeof active.focus === 'function') active.focus({ preventScroll: true })
      }

      const searchMatchedTools = useMemo(() => {
        if (data === null) return []
        const query = search.trim().toLowerCase()
        return data.tools.filter((tool) => {
          if (query.length === 0) return true
          return [tool.name, tool.command, localized(tool.description, isZh)]
            .join(' ').toLowerCase().includes(query)
        })
      }, [data, search, isZh])

      const visibleTools = useMemo(() => {
        if (data === null) return []
        return searchMatchedTools.filter(tool => filter === 'all' || tool.category === filter)
      }, [data, filter, searchMatchedTools])

      const groups = useMemo(() => {
        if (data === null) return []
        return data.categories
          .map(category => ({ ...category, items: visibleTools.filter(tool => tool.category === category.id) }))
          .filter(group => group.items.length > 0)
      }, [data, visibleTools])

      const selectedGuideMeta = data !== null && guideId !== null
        ? data.foundation.guides.find(item => item.id === guideId) || null
        : null
      const canCopy = typeof navigator !== 'undefined' && !!navigator.clipboard && typeof navigator.clipboard.writeText === 'function'
      const scannedLabel = data === null ? '' : formatTime(data.scannedAt, localeId)

      const header = h('header', { className: 'cm-hero' },
        h('div', { className: 'cm-hero-copy' },
          h('div', { className: 'cm-brandline' },
            h('span', { className: 'cm-brand' }, h(BrandGlyph, { size: 22 })),
            h('span', { className: 'cm-eyebrow' }, t('eyebrow')),
          ),
          h('h1', null, t('title')),
          h('p', { className: 'cm-subtitle' }, t('subtitle')),
        ),
        h('div', { className: 'cm-actions' },
          data !== null && scannedLabel
            ? h('span', { className: 'cm-scan-time' }, t('scanned'), ' ', h('time', { dateTime: data.scannedAt }, scannedLabel))
            : null,
          h('button', {
            type: 'button', className: 'cm-button cm-button-accent',
            disabled: busy || (data === null && error === null),
            onClick: () => load(true),
          },
          busy ? h('span', { className: 'cm-spinner', 'aria-hidden': 'true' }) : h(RefreshGlyph),
          h('span', null, busy ? t('scanning') : t('scan'))),
        ),
      )

      let content
      if (data === null) {
        if (error === null) {
          content = h('div', { className: 'cm-state', role: 'status' },
            h('span', { className: 'cm-spinner', 'aria-hidden': 'true' }),
            h('h2', null, t('loading.title')),
            h('p', null, t('loading.hint')),
          )
        } else {
          content = h('div', { className: 'cm-state', role: 'alert' },
            h('h2', null, t('error.title')),
            h('p', { className: 'cm-error-text' }, error),
            h('button', { type: 'button', className: 'cm-button cm-button-accent', onClick: () => load(false) }, t('error.retry')),
          )
        }
      } else {
        const summary = data.summary
        const foundation = data.foundation
        const metrics = h('div', { className: 'cm-metrics' },
          h(Metric, { value: summary.total, label: t('metric.tracked') }),
          h(Metric, { value: summary.detected, label: t('metric.detected'), tone: summary.detected > 0 ? 'ok' : null }),
          h(Metric, { value: summary.missing, label: t('metric.missing'), tone: summary.missing > 0 ? 'missing' : null }),
          h(Metric, { value: summary.errors, label: t('metric.errors'), tone: summary.errors > 0 ? 'error' : null }),
          h(Metric, { value: foundation.guides.length, label: t('metric.guides') }),
        )

        const banner = error === null ? null : h('div', { className: 'cm-banner', role: 'alert' },
          h('span', { className: 'cm-banner-text' }, t('error.refresh'), ' ', error),
          h('button', { type: 'button', className: 'cm-mini', onClick: () => load(true) }, t('error.retry')),
        )

        const tabs = h('div', { className: 'cm-tabs', role: 'group', 'aria-label': t('tabs.label') },
          h('button', {
            type: 'button', className: cc('cm-tab', tab === 'toolbox' && 'cm-tab-active'),
            'aria-pressed': tab === 'toolbox', onClick: () => setTab('toolbox'),
          }, t('tab.toolbox')),
          h('button', {
            type: 'button', className: cc('cm-tab', tab === 'foundation' && 'cm-tab-active'),
            'aria-pressed': tab === 'foundation', onClick: () => setTab('foundation'),
          }, t('tab.foundation')),
        )

        let panel
        if (tab === 'toolbox') {
          const filterOptions = [
            { id: 'all', label: t('filter.all'), count: searchMatchedTools.length },
            ...data.categories.map(category => ({
              id: category.id,
              label: localized(category.name, isZh),
              count: searchMatchedTools.filter(tool => tool.category === category.id).length,
            })),
          ]
          const toolbar = h('div', { className: 'cm-toolbar' },
            h('label', { className: 'cm-search' },
              h('span', { className: 'cm-sr-only' }, t('search.label')),
              h('input', {
                type: 'search', value: search, onChange: event => setSearch(event.target.value),
                placeholder: t('search.placeholder'), autoComplete: 'off', spellCheck: false,
              }),
            ),
            h('div', { className: 'cm-chips', role: 'group', 'aria-label': t('filter.label') },
              filterOptions.map(option => h('button', {
                key: option.id, type: 'button', className: 'cm-chip',
                'aria-pressed': filter === option.id, onClick: () => setFilter(option.id),
              }, option.label, h('span', { className: 'cm-chip-count' }, String(option.count))))),
          )

          panel = h('div', { className: 'cm-panel' },
            toolbar,
            groups.length === 0
              ? h('div', { className: 'cm-empty' },
                  h('h3', null, t('noResults.title')),
                  h('p', null, t('noResults.hint')),
                  h('button', {
                    type: 'button', className: 'cm-mini',
                    onClick: () => { setSearch(''); setFilter('all') },
                  }, t('noResults.clear')),
                )
              : groups.map(group => h('section', {
                  key: group.id, className: 'cm-group', 'aria-label': localized(group.name, isZh),
                },
                h('h2', { className: 'cm-group-title' },
                  localized(group.name, isZh),
                  h('span', { className: 'cm-group-count' }, String(group.items.length)),
                ),
                h('div', { className: 'cm-cards' },
                  group.items.map(tool => h(ToolCard, {
                    key: tool.id, tool, isZh, t, copied, copyFailedId, onCopy: handleCopy, canCopy,
                  })),
                ),
                )),
          )
        } else {
          const side = h('aside', { className: 'cm-foundation-side' },
            h('div', { className: 'cm-side-kicker' }, t('foundation.versionLabel')),
            h('div', { className: 'cm-side-version' }, `v${foundation.version}`),
            h('div', { className: 'cm-foundation-meta' },
              h('span', { className: cc('cm-badge', foundation.activeInPrompt && 'cm-badge-active') },
                h('span', { className: 'cm-dot', 'aria-hidden': 'true' }),
                foundation.activeInPrompt ? t('foundation.promptOn') : t('foundation.promptOff'),
              ),
            ),
            h('p', { className: 'cm-side-note' }, t('foundation.promptHint')),
            h('p', { className: 'cm-side-note' }, t('foundation.languageNote')),
            h('div', { ref: guideListRef },
              ['rule', 'playbook'].map(kind => h('div', { key: kind, className: 'cm-guide-group' },
                h('h3', { className: 'cm-guide-group-title' }, t(kind === 'rule' ? 'foundation.rules' : 'foundation.playbooks')),
                h('div', { className: 'cm-guide-list' },
                  foundation.guides.filter(item => item.kind === kind).map(item => h('button', {
                    key: item.id, type: 'button', className: 'cm-guide-button',
                    'aria-pressed': guideId === item.id,
                    title: localized(item.summary, isZh),
                    onClick: () => chooseGuide(item.id),
                  }, localized(item.title, isZh)))),
              )),
            ),
            h('p', { className: 'cm-side-note cm-upstream' },
              t('foundation.upstream'), ': ',
              h('a', { className: 'cm-link', href: foundation.upstream.repository, target: '_blank', rel: 'noreferrer noopener' }, foundation.upstream.name),
              ` · ${foundation.upstream.license}`,
            ),
          )

          let guideContent
          if (selectedGuideMeta === null || guideId === null) {
            guideContent = h('div', { className: 'cm-guide-placeholder' },
              h('h3', null, t('foundation.selectTitle')),
              h('p', null, t('foundation.selectHint')),
            )
          } else if (guide.status === 'loading' || guide.id !== guideId) {
            guideContent = h('div', { className: 'cm-guide-placeholder', role: 'status' },
              h('span', { className: 'cm-spinner', 'aria-hidden': 'true' }),
              h('p', null, t('foundation.loading')),
            )
          } else if (guide.status === 'error') {
            guideContent = h('div', { className: 'cm-guide-placeholder', role: 'alert' },
              h('h3', null, t('foundation.error')),
              h('p', { className: 'cm-error-text' }, guide.error || ''),
              h('button', {
                type: 'button', className: 'cm-mini', onClick: () => setGuideAttempt(value => value + 1),
              }, t('foundation.retry')),
            )
          } else if (guide.status === 'ready' && guide.content !== null) {
            const loaded = guide.content
            guideContent = h(React.Fragment, null,
              h('div', { className: 'cm-guide-head' },
                h('span', { className: 'cm-guide-kind' }, t(loaded.kind === 'rule' ? 'foundation.kind.rule' : 'foundation.kind.playbook')),
                h('code', { className: 'cm-guide-id' }, loaded.id),
                h('button', {
                  type: 'button', className: 'cm-mini cm-guide-change', onClick: focusGuidePicker,
                }, t('foundation.changeGuide')),
              ),
              h('h2', {
                className: 'cm-guide-title', ref: guideHeadingRef, tabIndex: -1,
              }, localized(loaded.title, isZh)),
              h('p', { className: 'cm-guide-summary' }, localized(loaded.summary, isZh)),
              h('hr', { className: 'cm-guide-rule' }),
              h(MarkdownView, {
                source: stripLeadingH1(loaded.markdown),
                guides: foundation.guides,
                currentFile: loaded.file,
                onGuideLink: chooseGuide,
              }),
            )
          } else {
            guideContent = h('div', { className: 'cm-guide-placeholder' },
              h('p', null, t('foundation.selectHint')),
            )
          }

          panel = h('div', { className: 'cm-panel' },
            h('div', { className: 'cm-foundation-intro' },
              h('h2', null, t('foundation.title')),
              h('p', null, t('foundation.subtitle')),
            ),
            h('div', { className: 'cm-foundation-grid' },
              side,
              h('article', { className: 'cm-guide-panel', ref: guidePanelRef }, guideContent),
            ),
          )
        }

        const body = h('div', { 'aria-busy': busy ? 'true' : undefined },
          metrics, banner, tabs, panel,
        )
        content = h(React.Fragment, null,
          body,
          h('p', { className: 'cm-footnote' },
            h('span', { className: 'cm-footnote-dot', 'aria-hidden': 'true' }),
            h('span', null, t('footnote')),
          ),
        )
      }

      const scanLive = data === null ? '' : busy ? t('scanning') : error === null
        ? `${t('announce.scanDone')} ${t('metric.detected')}: ${data.summary.detected}; ${t('metric.missing')}: ${data.summary.missing}; ${t('metric.errors')}: ${data.summary.errors}.`
        : ''
      const liveTool = data !== null && (copied !== null || copyFailedId !== null)
        ? data.tools.find(item => item.id === (copied ?? copyFailedId)) || null
        : null
      const copyLive = liveTool === null ? '' : `${copied === liveTool.id ? t('announce.copyDone') : t('announce.copyFailed')}${liveTool.name}`
      const liveGuideMeta = data !== null && guideId !== null
        ? data.foundation.guides.find(item => item.id === guideId) || null
        : null
      const guideLive = liveGuideMeta !== null && guide.status === 'ready' && guide.id === guideId
        ? `${t('announce.guideDone')}${localized(liveGuideMeta.title, isZh)}`
        : ''

      return h('div', { className: 'cm-page' },
        h('style', null, CSS),
        h('div', { className: 'cm-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, scanLive),
        h('div', { className: 'cm-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, copyLive),
        h('div', { className: 'cm-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, guideLive),
        h('div', { className: 'cm-shell' }, header, content),
      )
    }

    return {
      inject: ['slots', 'connection', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'coding-master: dictionaries')
        const t = ctx.locale.bind(NS)
        const Page = props => h(CodingMasterPage, Object.assign({}, props, { ctx, t }))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID }, Page))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 5, label: () => t('panel'),
        }, CodingMasterIcon))
      },
    }
  },
})
