# Claude Code 桌面会话管理程序 - 产品需求文档（PRD）

## 1. 产品概述与愿景

### 1.1 产品名称
Claude Session Manager（暂定名）

### 1.2 产品定位
一款 Windows 桌面应用程序，用于集中管理和快速访问 Claude Code CLI 在各个项目文件夹下的会话记录。用户可以按文件夹浏览会话、查看会话摘要，并一键在终端中恢复指定会话继续工作。

### 1.3 核心价值
- **可视化会话管理**：将散落在 `~/.claude/projects/` 下的会话文件以文件夹为维度直观呈现
- **快速恢复工作**：一键在终端中执行 `claude --resume <session-id>` 恢复历史会话
- **减少上下文切换**：无需手动查找会话 ID 和项目路径，桌面程序自动关联

### 1.4 背景知识：Claude Code 会话存储结构

Claude Code CLI 的会话数据存储在用户主目录下：

```
~/.claude/
├── projects/                                    # 项目级会话数据
│   ├── D--vibe-coding-test-notebook/           # 编码后的项目路径
│   │   ├── sessions-index.json                 # 会话索引
│   │   ├── <session-id>.jsonl                  # 会话对话记录
│   │   └── <session-id>/                       # 子代理数据
│   │       └── subagents/
│   │           ├── agent-<id>.jsonl
│   │           └── agent-<id>.meta.json
│   └── C--Users-username/                      # 另一个项目
│       ├── sessions-index.json
│       └── ...
├── history.jsonl                                # 全局命令历史
├── file-history/                                # 文件修改历史
└── settings.json                                # 全局配置
```

**路径编码规则**：将项目路径中的路径分隔符（`\` 或 `/`）和冒号替换为 `-`。
例如：`D:\vibe coding test\notebook` → `D--vibe-coding-test-notebook`

**sessions-index.json 结构**：
```json
{
  "version": 1,
  "entries": [
    {
      "sessionId": "0dee1ee6-fbb9-48fa-888d-523ef8fc9c7d",
      "fullPath": "C:\\Users\\87204\\.claude\\projects\\D--vibe-coding-test-notebook\\0dee1ee6-fbb9-48fa-888d-523ef8fc9c7d.jsonl",
      "fileMtime": 1778036493653,
      "firstPrompt": "帮我创建一个笔记应用",
      "summary": "创建了笔记应用的基本结构",
      "messageCount": 15,
      "created": "2026-05-06T03:00:30.237Z",
      "modified": "2026-05-06T03:01:30.236Z",
      "gitBranch": "main",
      "projectPath": "D:\\vibe coding test\\notebook",
      "isSidechain": false
    }
  ],
  "originalPath": "D:\\vibe coding test\\notebook"
}
```

---

## 2. 目标用户与使用场景

### 2.1 目标用户
- Claude Code CLI 的日常使用者
- 同时在多个项目中使用 Claude Code 的开发者
- 需要频繁恢复历史会话继续工作的开发者

### 2.2 典型使用场景

| 场景 | 描述 | 当前痛点 | 解决方案 |
|------|------|----------|----------|
| 恢复昨日会话 | 昨天在项目 A 中用 Claude Code 做了一半的工作，今天想继续 | 需要手动 cd 到目录、执行 `claude --resume`、再从列表中找会话 | 在程序中选择项目 A → 查看会话列表 → 点击恢复 |
| 多项目切换 | 同时在 3 个项目中使用 Claude Code，需要频繁切换 | 终端窗口多，容易混淆哪个窗口对应哪个项目 | 程序集中展示所有项目的会话状态 |
| 查找历史对话 | 想找到之前某次会话中 Claude 给出的解决方案 | 需要翻阅多个 .jsonl 文件或依赖终端历史 | 按项目筛选 + 会话摘要快速定位 |
| 新建会话 | 在某个项目目录下新建一个 Claude Code 会话 | 需要手动 cd + 执行 claude | 选择项目文件夹 → 点击"新建会话" |

---

## 3. 功能需求

### 3.1 核心功能（P0）

#### 3.1.1 文件夹/项目管理

**功能描述**：展示所有存在 Claude Code 会话的项目文件夹，支持浏览和筛选。

| 功能点 | 详细说明 |
|--------|----------|
| 项目列表 | 自动扫描 `~/.claude/projects/` 目录，解析每个子目录的 `sessions-index.json`，展示所有项目 |
| 项目信息展示 | 显示项目原始路径（从 `originalPath` 字段解码）、会话数量、最近活跃时间 |
| 项目排序 | 支持按最近活跃时间、会话数量、项目名称排序 |
| 项目搜索 | 支持按项目路径关键词搜索筛选 |
| 手动添加文件夹 | 支持手动选择一个本地文件夹，程序自动查找该文件夹下是否有对应的 Claude Code 会话 |
| 项目刷新 | 支持手动刷新项目列表，重新扫描 `~/.claude/projects/` 目录 |

#### 3.1.2 会话列表

**功能描述**：选择一个项目文件夹后，展示该项目下所有的 Claude Code 会话。

| 功能点 | 详细说明 |
|--------|----------|
| 会话列表展示 | 读取 `sessions-index.json` 的 `entries`，展示每个会话的摘要信息 |
| 会话信息展示 | 显示：会话 ID（缩略）、首条提示词（firstPrompt）、摘要（summary）、消息数量（messageCount）、创建时间、修改时间、Git 分支 |
| 会话状态标识 | 通过检查会话对应的 .jsonl 文件是否存在、以及是否有活跃进程来判断状态：活跃（live）/ 最近活跃（recently active）/ 空闲（idle） |
| 会话排序 | 支持按修改时间、创建时间、消息数量排序 |
| 会话搜索 | 支持按 firstPrompt、summary 关键词搜索 |
| 空会话过滤 | 可选过滤掉 messageCount 为 0 或 firstPrompt 为 "No prompt" 的空会话 |

#### 3.1.3 恢复会话

**功能描述**：选择一个会话后，在新的终端窗口中执行 `claude --resume <session-id>` 恢复该会话。

| 功能点 | 详细说明 |
|--------|----------|
| 一键恢复 | 点击"恢复会话"按钮，程序打开一个新的 cmd/PowerShell 窗口，自动 cd 到项目路径并执行 `claude --resume <session-id>` |
| 终端类型选择 | 支持选择使用 cmd、PowerShell、Windows Terminal 打开 |
| 工作目录 | 自动将终端的工作目录设置为项目的原始路径（originalPath） |
| 命令预览 | 执行前可预览即将执行的完整命令，确认无误后再执行 |

#### 3.1.4 新建会话

**功能描述**：在选定的项目文件夹下新建一个 Claude Code 会话。

| 功能点 | 详细说明 |
|--------|----------|
| 一键新建 | 选择项目文件夹后，点击"新建会话"，打开终端并 cd 到项目路径，执行 `claude` |
| 终端类型选择 | 同恢复会话的终端类型选择 |

### 3.2 辅助功能（P1）

#### 3.2.1 会话详情预览

**功能描述**：在不打开终端的情况下，快速预览会话的对话内容。

| 功能点 | 详细说明 |
|--------|----------|
| 对话时间线 | 解析 .jsonl 文件，以时间线形式展示对话内容 |
| 消息分类展示 | 区分用户消息（user）、助手回复（assistant）、工具调用（tool）、系统消息（system），使用不同样式 |
| 工具调用折叠 | 工具调用默认折叠，点击展开查看输入参数和输出结果 |
| 消息搜索 | 在当前会话内搜索关键词 |

#### 3.2.2 会话管理

**功能描述**：对历史会话进行管理操作。

| 功能点 | 详细说明 |
|--------|----------|
| 会话重命名 | 为会话设置自定义名称，方便识别（在 .jsonl 末尾追加 `{"type":"custom-title"}` 记录） |
| 会话删除 | 删除会话及其关联数据（.jsonl 文件、子代理目录、file-history 等），需二次确认 |
| 批量删除 | 支持多选会话批量删除，显示将释放的磁盘空间 |
| 磁盘占用 | 显示每个会话的磁盘占用大小 |

#### 3.2.3 全局搜索

**功能描述**：跨项目、跨会话搜索对话内容。

| 功能点 | 详细说明 |
|--------|----------|
| 全文搜索 | 输入关键词，扫描所有项目的所有会话 .jsonl 文件，返回匹配结果 |
| 结果定位 | 点击搜索结果直接跳转到对应会话的详情预览，并高亮匹配内容 |
| 搜索范围 | 覆盖用户消息、助手回复、工具调用参数 |

### 3.3 增强功能（P2）

#### 3.3.1 会话收藏与分组

| 功能点 | 详细说明 |
|--------|----------|
| 收藏会话 | 标记重要会话为收藏，置顶显示 |
| 自定义分组 | 创建自定义分组，将不同项目的会话归入同一分组管理 |

#### 3.3.2 会话统计

| 功能点 | 详细说明 |
|--------|----------|
| 使用概览 | 统计每日/每周/每月的会话数量、消息数量 |
| 项目活跃度 | 展示各项目的活跃度排行 |
| 磁盘占用分析 | 可视化展示各项目、各会话的磁盘占用 |

#### 3.3.3 系统托盘与快捷操作

| 功能点 | 详细说明 |
|--------|----------|
| 最小化到托盘 | 关闭窗口时最小化到系统托盘，保持后台运行 |
| 快捷恢复 | 托盘右键菜单显示最近使用的会话，一键恢复 |
| 全局快捷键 | 设置全局快捷键快速唤起程序 |

---

## 4. 非功能需求

### 4.1 性能要求

| 指标 | 要求 |
|------|------|
| 启动时间 | 冷启动 ≤ 3 秒 |
| 项目列表加载 | 100 个项目内 ≤ 1 秒 |
| 会话列表加载 | 单项目 1000 个会话内 ≤ 1 秒 |
| 会话详情加载 | 单会话 10000 条消息内 ≤ 2 秒 |
| 全文搜索 | 100 个会话内搜索响应 ≤ 3 秒 |
| 内存占用 | 空闲状态 ≤ 150MB |

### 4.2 兼容性要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Windows 10 及以上 |
| 终端支持 | cmd、PowerShell 5+、Windows Terminal |
| Claude Code 版本 | 兼容 Claude Code CLI 最新稳定版 |
| 系统架构 | x64 |

### 4.3 安全要求

| 项目 | 要求 |
|------|------|
| 数据读取 | 仅读取 `~/.claude/` 目录下的文件，不修改任何会话数据（删除操作除外） |
| 敏感信息 | 不在界面上显示 API Key、Token 等敏感信息 |
| 删除保护 | 删除操作需二次确认，且显示即将删除的文件列表 |
| 本地运行 | 所有数据在本地处理，不发送任何数据到远程服务器 |

### 4.4 可靠性要求

| 项目 | 要求 |
|------|------|
| 文件解析容错 | 解析 .jsonl 文件时遇到格式错误不崩溃，跳过错误行并记录日志 |
| 索引缺失处理 | sessions-index.json 不存在时，回退到扫描目录下的 .jsonl 文件 |
| 并发安全 | 读取会话文件时不锁定文件，不影响 Claude Code CLI 的正常运行 |

---

## 5. 技术方案建议

### 5.1 推荐技术栈

| 层级 | 技术选型 | 理由 |
|------|----------|------|
| 框架 | Electron + React | 跨平台桌面应用成熟方案，生态丰富；React 组件化开发效率高 |
| 语言 | TypeScript | 类型安全，提升开发效率和代码质量 |
| UI 组件库 | Ant Design / shadcn/ui | 成熟的桌面端 UI 组件库，开箱即用 |
| 构建 | Vite + electron-builder | Vite 开发体验好，electron-builder 打包发布成熟 |
| 状态管理 | Zustand | 轻量级状态管理，适合中等复杂度应用 |
| 文件读取 | Node.js fs 模块 | Electron 主进程直接访问文件系统 |
| 终端启动 | node-child-process | 使用 `child_process.exec` 启动终端进程 |

### 5.2 备选方案

| 方案 | 优点 | 缺点 |
|------|------|------|
| Tauri + React | 安装包更小，内存占用更低 | Rust 学习曲线，Windows 兼容性需验证 |
| WPF + C# | 原生 Windows 体验 | 技术栈与 Web 生态割裂，开发效率较低 |
| 本地 Web 应用 | 开发最简单 | 需要额外启动服务器，用户体验不如原生 |

### 5.3 架构设计

```
┌─────────────────────────────────────────┐
│              渲染进程 (React)             │
│  ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │ 项目列表  │ │ 会话列表  │ │ 会话详情 │ │
│  └──────────┘ └──────────┘ └─────────┘ │
│  ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │ 全局搜索  │ │ 设置页面  │ │ 统计页面 │ │
│  └──────────┘ └──────────┘ └─────────┘ │
└──────────────────┬──────────────────────┘
                   │ IPC 通信
┌──────────────────┴──────────────────────┐
│              主进程 (Node.js)             │
│  ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │ 文件扫描  │ │ JSONL解析 │ │ 终端启动 │ │
│  └──────────┘ └──────────┘ └─────────┘ │
│  ┌──────────┐ ┌──────────┐             │
│  │ 会话管理  │ │ 系统托盘  │             │
│  └──────────┘ └──────────┘             │
└─────────────────────────────────────────┘
```

---

## 6. 信息架构与页面结构

### 6.1 页面结构

```
主窗口
├── 侧边栏（项目列表）
│   ├── 搜索框
│   ├── 排序选项
│   └── 项目列表
│       └── 项目项
│           ├── 项目路径
│           ├── 会话数量
│           └── 最近活跃时间
├── 主内容区
│   ├── 会话列表页（默认）
│   │   ├── 工具栏（新建会话、排序、搜索、过滤）
│   │   └── 会话卡片列表
│   │       └── 会话卡片
│   │           ├── 首条提示词 / 自定义名称
│   │           ├── 摘要
│   │           ├── 消息数量、创建时间、修改时间
│   │           ├── Git 分支
│   │           ├── 状态徽章
│   │           └── 操作按钮（恢复、预览、删除）
│   ├── 会话详情页
│   │   ├── 会话头部信息
│   │   └── 对话时间线
│   │       ├── 用户消息
│   │       ├── 助手回复
│   │       ├── 工具调用（可折叠）
│   │       └── 系统消息
│   └── 全局搜索页
│       ├── 搜索输入框
│       └── 搜索结果列表
└── 状态栏
    ├── Claude Code 版本
    ├── 项目总数 / 会话总数
    └── 磁盘占用
```

### 6.2 交互流程

#### 6.2.1 恢复会话流程

```
用户点击项目 → 加载会话列表 → 用户选择会话 → 点击"恢复会话"
    → 弹出命令预览对话框（显示即将执行的命令和工作目录）
    → 用户确认 → 打开终端窗口 → cd 到项目路径 → 执行 claude --resume <session-id>
```

#### 6.2.2 新建会话流程

```
用户点击项目 → 点击"新建会话" → 打开终端窗口 → cd 到项目路径 → 执行 claude
```

#### 6.2.3 查看会话详情流程

```
用户点击项目 → 加载会话列表 → 用户点击会话卡片 → 加载 .jsonl 文件
    → 解析对话内容 → 渲染时间线视图
```

---

## 7. 数据模型设计

### 7.1 核心数据模型

```typescript
interface Project {
  id: string
  encodedPath: string
  originalPath: string
  sessionCount: number
  totalDiskUsage: number
  lastActiveTime: Date | null
  sessions: Session[]
}

interface Session {
  sessionId: string
  projectPath: string
  firstPrompt: string
  summary: string | null
  customTitle: string | null
  messageCount: number
  created: Date
  modified: Date
  gitBranch: string
  isSidechain: boolean
  status: 'live' | 'recently-active' | 'idle'
  diskUsage: number
  jsonlPath: string
}

interface SessionDetail {
  sessionId: string
  messages: Message[]
}

interface Message {
  uuid: string
  parentUuid: string | null
  type: 'user' | 'assistant' | 'tool' | 'system' | 'attachment'
  timestamp: Date
  content: MessageContent[]
  model?: string
  usage?: TokenUsage
}

interface MessageContent {
  type: 'text' | 'tool_use' | 'tool_result' | 'thinking'
  text?: string
  toolUseId?: string
  toolName?: string
  toolInput?: Record<string, unknown>
  toolOutput?: string
}

interface TokenUsage {
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
}

interface AppSettings {
  defaultTerminal: 'cmd' | 'powershell' | 'windows-terminal'
  confirmBeforeResume: boolean
  filterEmptySessions: boolean
  theme: 'light' | 'dark' | 'system'
}
```

### 7.2 数据流向

```
~/.claude/projects/                    → 主进程扫描
    ↓
sessions-index.json                    → 解析为 Project[] + Session[]
    ↓
<session-id>.jsonl                     → 按需解析为 SessionDetail
    ↓
IPC 传输到渲染进程                       → React 组件渲染
```

---

## 8. 里程碑与优先级

### Phase 1：MVP（核心可用）

**目标**：实现最基本的项目浏览和会话恢复功能。

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 项目列表展示 | P0 | 扫描 ~/.claude/projects/ 并展示 |
| 会话列表展示 | P0 | 读取 sessions-index.json 展示会话 |
| 恢复会话 | P0 | 打开终端执行 claude --resume |
| 新建会话 | P0 | 打开终端执行 claude |
| 项目搜索 | P0 | 按路径关键词筛选 |
| 会话搜索 | P0 | 按 firstPrompt/summary 筛选 |

### Phase 2：体验增强

**目标**：提升使用体验，增加会话预览和管理能力。

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 会话详情预览 | P1 | 解析 .jsonl 展示对话时间线 |
| 会话删除 | P1 | 删除会话及关联数据 |
| 会话重命名 | P1 | 自定义会话名称 |
| 磁盘占用展示 | P1 | 显示会话/项目磁盘占用 |
| 设置页面 | P1 | 终端类型、主题等配置 |
| 空会话过滤 | P1 | 过滤无效会话 |

### Phase 3：高级功能

**目标**：增加高级搜索、统计和便捷功能。

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 全局全文搜索 | P2 | 跨项目跨会话搜索 |
| 会话收藏 | P2 | 标记重要会话 |
| 使用统计 | P2 | 会话数量、消息数量统计 |
| 系统托盘 | P2 | 最小化到托盘 + 快捷恢复 |
| 全局快捷键 | P2 | 快速唤起程序 |
| 磁盘占用可视化 | P2 | 图表展示磁盘占用分布 |

---

## 附录 A：终端启动命令参考

### Windows 下打开新终端并执行命令的方式

```javascript
// cmd
const { exec } = require('child_process')
exec('start cmd /k "cd /d D:\\project && claude --resume abc123"')

// PowerShell
exec('start powershell -NoExit -Command "cd D:\\project; claude --resume abc123"')

// Windows Terminal
exec('wt -d "D:\\project" cmd /k "claude --resume abc123"')
exec('wt -d "D:\\project" powershell -NoExit -Command "claude --resume abc123"')
```

## 附录 B：sessions-index.json 完整字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| sessionId | string | 会话唯一标识（UUID 格式） |
| fullPath | string | .jsonl 文件的完整路径 |
| fileMtime | number | 文件最后修改时间（毫秒时间戳） |
| firstPrompt | string | 会话中用户的第一条输入，空会话为 "No prompt" |
| summary | string | 会话摘要，由 Claude 自动生成 |
| messageCount | number | 会话中的消息总数 |
| created | string | 会话创建时间（ISO 8601 格式） |
| modified | string | 会话最后修改时间（ISO 8601 格式） |
| gitBranch | string | 会话时的 Git 分支名 |
| projectPath | string | 项目原始路径 |
| isSidechain | boolean | 是否为分支对话 |
