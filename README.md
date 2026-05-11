# 云星计划 MemoPlanner

> 一款面向个人学习、工作交付与日程自律的本地桌面计划管理工具。它把「计划安排」「强提醒」「备忘记录」「完成凭证」和「数据备份」放在同一个轻量应用里，帮助你从想起来、做下去，到留下可追溯结果。

![Electron](https://img.shields.io/badge/Electron-28-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)

## 项目简介

云星计划（MemoPlanner）是一个基于 Electron + React + TypeScript 构建的跨平台桌面效率应用。它不是单纯的待办清单，而是围绕「按时间执行任务」设计：你可以在日历里安排计划，设置桌面通知、全屏强提醒或自动打开文件/应用/网页；任务完成后还可以上传完成凭证，形成可复盘、可证明的执行记录。

项目数据默认保存在本机，适合希望保持隐私、减少云同步依赖，同时又需要高频提醒和结构化记录的人群。

## 它解决什么痛点

- **计划散落在多个地方**：日程、备忘、提醒、文件资料分散，执行时容易漏掉上下文。
- **普通提醒太容易被忽略**：系统通知一闪而过，重要事项缺少足够强的打断能力。
- **重复计划创建麻烦**：连续多天相同安排需要反复录入，浪费时间。
- **完成后缺少证据链**：任务做没做、交付文件在哪、结果如何，后续复盘很难追踪。
- **个人数据不想依赖云端**：许多轻量计划工具默认云同步，不适合隐私敏感或离线场景。

## 核心优势

- **本地优先**：使用 `electron-store` 保存数据，默认不依赖后端服务。
- **强提醒机制**：支持系统通知、全屏提醒、自动打开目标路径，适合关键任务场景。
- **日历化计划管理**：按月视图和日期列表组织任务，直观看到每天安排。
- **完成凭证归档**：完成任务时可保存文件凭证，后续可一键打开查看。
- **备忘与计划结合**：内置富文本备忘录，灵感、资料、会议记录可以集中管理。
- **Excel 数据备份**：支持导出任务、备忘录、提醒记录，方便迁移、留档和二次整理。
- **跨平台技术栈**：Electron Builder 已配置 Windows、macOS、Linux 打包脚本。

## 功能一览

### 仪表盘

- 展示今日计划、待办数量和已完成任务统计。
- 汇总近期即将触发的提醒。
- 支持从首页快速完成任务并查看完成凭证。

### 计划管理

- 月历视图查看每天任务分布。
- 按日期创建、编辑、删除任务。
- 支持任务标题、描述、开始/结束时间、优先级、标签。
- 支持批量复制计划到连续日期，适合课程、训练、工作排期等重复安排。
- 支持完成任务时上传凭证文件。

### 提醒中心

- 集中管理所有开启提醒的任务。
- 支持系统通知、全屏强提醒、自动操作三种提醒方式。
- 可设置提前提醒时间。
- 支持批量选择和批量删除提醒任务。

### 自动操作

提醒触发时可以自动打开：

- 本地应用程序
- 本地文件
- 网页链接

适合上课/开会前自动打开资料、工作开始前自动启动软件、学习前自动打开指定网页。

### 备忘录

- 支持富文本编辑。
- 支持自动保存。
- 支持搜索备忘内容。
- 支持置顶重要备忘。

### 数据管理

- 支持导出 Excel 备份文件。
- 备份内容包含任务、备忘录、提醒记录。
- 预留 Excel 导入解析能力，后续可继续完善为完整恢复功能。

## 技术架构

```text
MemoPlanner
├─ Electron Main Process      # 窗口、提醒定时器、系统通知、文件打开、凭证保存
├─ Electron Preload           # 安全暴露 IPC API 给渲染层
├─ React Renderer             # 页面、组件、交互界面
├─ Zustand Store              # 前端状态管理
├─ electron-store             # 本地持久化存储
├─ React Router               # 页面路由
├─ Tailwind CSS               # UI 样式
└─ electron-builder           # 桌面应用打包
```

## 技术栈

- **桌面端框架**：Electron、electron-vite、electron-builder
- **前端框架**：React 18、TypeScript、Vite
- **路由与状态**：React Router、Zustand
- **样式与动效**：Tailwind CSS、Framer Motion、Lucide Icons
- **编辑器**：React Quill
- **数据与文件**：electron-store、xlsx、file-saver
- **时间处理**：date-fns

## 快速开始

### 环境要求

- Node.js 18 或更高版本
- npm 9 或更高版本
- Windows、macOS 或 Linux 桌面环境

### 安装依赖

```bash
npm install
```

### 开发运行

```bash
npm run dev
```

### 类型检查

```bash
npm run typecheck
```

### 代码检查

```bash
npm run lint
```

### 格式化代码

```bash
npm run format
```

## 打包发布

### Windows 安装包

```bash
npm run build:win
```

生成结果默认输出到 `dist_release/`。

### macOS

```bash
npm run build:mac
```

### Linux

```bash
npm run build:linux
```

### 仅生成未打包目录

```bash
npm run build:unpack
```

## 使用方法

1. 打开应用后进入仪表盘，查看今日计划和即将到来的提醒。
2. 在「计划管理」中选择日期，点击「新建计划」。
3. 填写任务标题、时间、优先级、标签和提醒方式。
4. 如果是连续多天重复任务，开启批量复制并选择结束日期。
5. 到达提醒时间后，应用会按设置触发系统通知、全屏提醒或自动打开目标。
6. 完成任务时上传凭证文件，应用会将凭证复制到本地数据目录并绑定到任务。
7. 在「备忘录」中记录资料、灵感和任务上下文。
8. 在「设置」中导出 Excel 备份，便于留档或迁移。

## 适用场景

- 学生课程计划、作业提醒、考试复习打卡。
- 自媒体/创作者内容排期与交付凭证管理。
- 远程办公的会议、任务、资料打开提醒。
- 个人习惯养成、训练计划、项目推进。
- 需要本地保存数据、不想依赖在线 SaaS 的个人效率场景。

## 项目目录

```text
src/
├─ main/                    # Electron 主进程
│  └─ index.ts              # 窗口创建、提醒轮询、IPC、文件处理
├─ preload/                 # 预加载脚本
│  ├─ index.ts              # 暴露安全 API
│  └─ index.d.ts            # API 类型声明
└─ renderer/                # React 渲染层
   └─ src/
      ├─ components/        # 通用组件与弹窗
      ├─ pages/             # 仪表盘、计划、备忘、提醒、设置页面
      ├─ store/             # Zustand 状态管理
      ├─ types/             # 业务类型定义
      └─ assets/            # 样式与静态资源
```

## 当前版本说明

当前版本为 `v1.0.1`。项目已经具备桌面计划管理、提醒、备忘、凭证和导出备份的核心闭环。部分能力仍可继续增强，例如完整 Excel 导入恢复、深色模式持久化、提醒触发历史记录完善、自动更新地址配置等。

## GitHub 上传建议

上传 GitHub 前建议确认：

- 不提交 `node_modules/`、`dist/`、`out/` 等依赖与构建目录。
- `dist_release/` 和最终安装包建议通过 GitHub Releases 发布，不建议直接作为源码提交。
- 如果仓库需要展示安装包，可以在 GitHub Release 中上传 `.exe`、`.dmg`、`.AppImage` 等文件。
- 建议补充项目截图或演示 GIF，能显著提升产品展示效果。

## 后续优化方向

- 完善 Excel 导入，支持从备份文件完整恢复任务和备忘录。
- 增加提醒触发日志，记录确认、忽略、稍后提醒等行为。
- 增加主题配置持久化和更完整的深色模式。
- 增加任务搜索、标签筛选、状态筛选和统计报表。
- 增加自动更新服务地址，接入正式发布渠道。
- 增加多语言或修复界面文案编码后，提升国际化可维护性。

## License

当前项目尚未声明开源协议。如果计划公开开源，建议在发布前选择并添加合适的许可证，例如 MIT、Apache-2.0 或 GPL-3.0。
