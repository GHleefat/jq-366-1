## 1. 架构设计

```mermaid
flowchart TB
    "Frontend[前端 React + Vite]" --> "Parser[Git Log 解析器]"
    "Parser" --> "LayoutEngine[布局引擎]"
    "LayoutEngine" --> "SVGRenderer[SVG 渲染器]"
    "SVGRenderer" --> "InteractionLayer[交互层]"
    "InteractionLayer" --> "DetailPanel[详情面板]"
```

纯前端架构，无需后端服务。所有解析、布局、渲染在浏览器端完成。

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS + Vite
- 初始化工具：vite-init（react-ts 模板）
- 状态管理：Zustand
- 图标：lucide-react
- 无后端、无数据库

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面：包含输入区和可视化画布 |

单页面应用，输入区和可视化区通过状态切换或并排显示。

## 4. 核心模块设计

### 4.1 Git Log 解析器（Parser）

支持两种输入格式：

**格式 A：`git log --graph --oneline --all` 输出**
```
* abc1234 (HEAD -> main) feat: add login
|\
| * def5678 (feature/auth) implement auth
|/
* ghi9012 initial commit
```

**格式 B：简单提交记录**
```
abc1234 feat: add login
def5678 implement auth
ghi9012 initial commit
```

解析输出数据结构：
```typescript
interface CommitNode {
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  date: string;
  parents: string[];
  branch?: string;
  lane: number;
  x: number;
  y: number;
}

interface CommitEdge {
  from: string;
  to: string;
  lane: number;
  isMerge: boolean;
}
```

### 4.2 布局引擎（Layout Engine）

- 采用泳道（Lane）算法：每个分支分配一个泳道列
- 主分支（main/master）居中，其余分支向两侧展开
- 合并节点占多个泳道
- Y 轴按时间倒序排列（最新提交在顶部）
- 节点间距固定，支持画布平移缩放

### 4.3 SVG 渲染器

- 节点：圆形 `<circle>` + 文字 `<text>`
- 连线：贝塞尔曲线 `<path>`，分支彩色
- 节点 hover 效果：CSS transition 放大 + 发光
- 点击节点：触发详情面板显示

### 4.4 交互层

- 画布平移：鼠标拖拽 / 触摸滑动
- 画布缩放：滚轮 / 双指缩放
- 节点点击：弹出详情面板
- 工具栏：缩放按钮、重置视图、适应画布

## 5. 组件结构

```
src/
├── components/
│   ├── InputPanel.tsx        # 输入面板
│   ├── CommitTree.tsx        # 提交树画布
│   ├── CommitNode.tsx        # 单个提交节点
│   ├── CommitEdge.tsx        # 单条连线
│   ├── DetailPanel.tsx       # 详情面板
│   ├── Toolbar.tsx           # 工具栏
│   └── SampleButtons.tsx     # 示例数据按钮组
├── hooks/
│   └── useGitParser.ts       # Git log 解析 Hook
├── utils/
│   ├── parser.ts             # 解析器核心逻辑
│   ├── layout.ts             # 布局算法
│   └── samples.ts            # 示例数据
├── store/
│   └── useStore.ts           # Zustand 状态管理
└── pages/
    └── Home.tsx               # 主页面
```

## 6. 分支持色方案

```typescript
const BRANCH_COLORS = [
  '#3fb950', // 绿 - main/master
  '#58a6ff', // 蓝
  '#bc8cff', // 紫
  '#f0883e', // 橙
  '#f778ba', // 粉
  '#79c0ff', // 浅蓝
  '#d2a8ff', // 浅紫
  '#ffa657', // 浅橙
];
```
