# Claude Session Manager

一款 Windows 桌面应用程序，用于集中管理和快速访问 [Claude Code](https://docs.anthropic.com/en/docs/claude-code) CLI 在各个项目文件夹下的会话记录。

## 功能特性

- **项目列表**：自动扫描 `~/.claude/projects/` 目录，以文件夹为维度展示所有存在 Claude Code 会话的项目
- **会话浏览**：选择项目后，展示该项目下所有会话的摘要信息（首条提示词、摘要、消息数量、时间、Git 分支）
- **恢复会话**：一键在终端中执行 `claude --resume <session-id>` 恢复历史会话，支持选择 CMD / PowerShell / Windows Terminal
- **新建会话**：在选定项目目录下打开终端并执行 `claude` 启动新会话
- **项目搜索**：按项目路径关键词筛选，支持 Ctrl+K 快捷键
- **会话搜索**：按提示词（firstPrompt）或摘要（summary）关键词筛选会话

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Electron 33 |
| 前端 | React 18 + TypeScript |
| UI 组件库 | Ant Design 5 |
| 状态管理 | Zustand 5 |
| 构建工具 | electron-vite + Vite |
| 打包 | electron-builder |

## 前置要求

- **Node.js** 22+（推荐 24）
- **npm** 10+
- **Claude Code CLI** 已安装并配置（[安装指南](https://docs.anthropic.com/en/docs/claude-code)）
- **操作系统**：Windows 10 及以上

## 启动方式

### 开发模式

```bash
npm install
npm run dev
```

启动后会自动打开 Electron 窗口，渲染进程由 Vite 开发服务器提供热更新支持。

### 生产构建

```bash
npm run build
```

构建产物输出到 `out/` 目录，包含主进程、预加载脚本和渲染进程的编译结果。

### 类型检查

```bash
npx tsc --noEmit -p tsconfig.node.json
npx tsc --noEmit -p tsconfig.web.json
```

## 项目结构

```
src/
├── main/                              # Electron 主进程
│   ├── index.ts                       # 入口：创建窗口 + 注册 IPC
│   ├── ipc/
│   │   └── handlers.ts                # IPC 处理器
│   └── services/
│       ├── projectScanner.ts          # 扫描 ~/.claude/projects/ 目录
│       ├── sessionParser.ts           # 解析 sessions-index.json
│       └── terminalLauncher.ts        # 启动终端执行 claude 命令
├── preload/
│   ├── index.ts                       # contextBridge 暴露 API 到渲染进程
│   └── index.d.ts                     # 类型声明
└── renderer/                          # React 渲染进程
    ├── index.html                     # HTML 入口
    └── src/
        ├── main.tsx                   # React 入口
        ├── App.tsx                    # 主布局（侧边栏 + 内容区）
        ├── App.css                    # 全局样式
        ├── components/
        │   ├── ProjectList.tsx        # 项目列表侧边栏
        │   └── SessionList.tsx        # 会话列表主内容区
        ├── stores/
        │   └── appStore.ts            # Zustand 全局状态管理
        └── types/
            └── index.d.ts             # 渲染进程类型声明
```

## 架构概览

```
┌──────────────────────────────────┐
│        渲染进程 (React)           │
│  ProjectList  │  SessionList     │
│       appStore (Zustand)         │
└──────────────┬───────────────────┘
               │ window.api (contextBridge)
┌──────────────┴───────────────────┐
│        预加载脚本 (preload)        │
│  ipcRenderer.invoke()            │
└──────────────┬───────────────────┘
               │ IPC 通信
┌──────────────┴───────────────────┐
│        主进程 (Node.js)           │
│  projectScanner │ sessionParser  │
│  terminalLauncher                │
└──────────────┬───────────────────┘
               │ 文件读取 / 命令执行
        ~/.claude/projects/
```

## Claude Code 会话存储结构

本程序读取 Claude Code CLI 在本地存储的会话数据，其目录结构如下：

```
~/.claude/projects/
├── D--vibe-coding-test-notebook/      # 编码后的项目路径
│   ├── sessions-index.json            # 会话索引
│   ├── <session-id>.jsonl             # 会话对话记录
│   └── <session-id>/                  # 子代理数据
└── C--Users-username/                 # 另一个项目
    ├── sessions-index.json
    └── ...
```

**路径编码规则**：将项目路径中的路径分隔符和冒号替换为 `-`。
例如：`D:\vibe coding test\notebook` → `D--vibe-coding-test-notebook`

## 许可证

MIT
