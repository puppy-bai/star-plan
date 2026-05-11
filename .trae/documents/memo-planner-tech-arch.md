## 1. 架构设计

```mermaid
graph TD
    A[Electron Main Process] --> B[Electron Renderer Process]
    B --> C[React Application]
    C --> D[Local Storage Service]
    C --> E[Notification Service]
    A --> F[System Integration]
    A --> G[File System Access]
    
    subgraph "Frontend Layer"
        C
        D
        E
    end
    
    subgraph "Electron Layer"
        A
        B
        F
        G
    end
```

## 2. 技术栈描述

- **前端框架**：React@18 + TypeScript
- **样式框架**：TailwindCSS@3
- **构建工具**：Vite
- **状态管理**：React Context + useReducer
- **本地数据库**：electron-store + lowdb
- **富文本编辑器**：react-quill
- **日期处理**：date-fns
- **图标库**：lucide-react

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 仪表盘首页，显示今日概览 |
| /planner | 计划管理页面，日历和任务列表 |
| /memos | 备忘录页面，笔记管理 |
| /reminders | 提醒中心，配置和历史记录 |
| /settings | 设置页面，应用配置选项 |

## 4. 核心数据结构

### 4.1 计划任务 (Task)
```typescript
interface Task {
  id: string
  title: string
  description: string
  startTime: Date
  endTime: Date
  priority: 'low' | 'medium' | 'high'
  status: 'pending' | 'completed' | 'cancelled'
  tags: string[]
  reminder: {
    enabled: boolean
    timeBefore: number // 分钟
    type: 'notification' | 'fullscreen' | 'auto'
    autoAction?: {
      type: 'openApp' | 'openFile' | 'openUrl'
      target: string
    }
  }
  recurring?: {
    enabled: boolean
    pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
    interval: number
    endDate?: Date
  }
  createdAt: Date
  updatedAt: Date
}
```

### 4.2 备忘录 (Memo)
```typescript
interface Memo {
  id: string
  title: string
  content: string // HTML格式
  contentType: 'text' | 'html' | 'markdown'
  tags: string[]
  pinned: boolean
  color?: string
  createdAt: Date
  updatedAt: Date
}
```

### 4.3 提醒记录 (ReminderLog)
```typescript
interface ReminderLog {
  id: string
  taskId: string
  triggeredAt: Date
  acknowledgedAt?: Date
  action: 'completed' | 'snoozed' | 'dismissed'
  snoozeDuration?: number
}
```

## 5. 主进程架构

```mermaid
graph TD
    A[Main Process] --> B[Window Manager]
    A --> C[Notification Manager]
    A --> D[Auto Launcher]
    A --> E[Data Storage]
    A --> F[Global Shortcuts]
    
    B --> G[Dashboard Window]
    B --> H[Fullscreen Alert]
    C --> I[System Notifications]
    C --> H
    D --> J[App Launcher]
    D --> K[File Opener]
    E --> L[JSON Database]
    F --> M[Keyboard Shortcuts]
```

## 6. 数据模型设计

### 6.1 数据库结构
```mermaid
erDiagram
    TASK ||--o{ REMINDER_LOG : triggers
    MEMO ||--o{ TAG : contains
    TASK ||--o{ TAG : contains
    
    TASK {
        string id PK
        string title
        string description
        datetime startTime
        datetime endTime
        string priority
        string status
        json reminder
        json recurring
        datetime createdAt
        datetime updatedAt
    }
    
    MEMO {
        string id PK
        string title
        string content
        string contentType
        boolean pinned
        string color
        datetime createdAt
        datetime updatedAt
    }
    
    TAG {
        string id PK
        string name
        string color
        string type
    }
    
    REMINDER_LOG {
        string id PK
        string taskId FK
        datetime triggeredAt
        datetime acknowledgedAt
        string action
        integer snoozeDuration
    }
```

### 6.2 数据存储实现
```javascript
// electron-store 配置示例
const Store = require('electron-store')

const taskStore = new Store({
  name: 'tasks',
  defaults: { tasks: [] }
})

const memoStore = new Store({
  name: 'memos',
  defaults: { memos: [] }
})

const reminderLogStore = new Store({
  name: 'reminderLogs',
  defaults: { logs: [] }
})
```

## 7. 关键功能实现

### 7.1 全屏提醒系统
- 创建独立的fullscreen窗口
- 置顶显示，阻止其他操作
- 倒计时显示和强制交互
- 自动记录用户响应

### 7.2 自动化操作
- 使用Node.js child_process启动应用
- 支持exe、bat、lnk等格式
- 文件打开使用默认关联程序
- 错误处理和用户反馈

### 7.3 重复任务处理
- 基于cron表达式的任务调度
- 自动生成后续任务实例
- 支持跳过节假日和特定日期
- 批量操作和状态同步