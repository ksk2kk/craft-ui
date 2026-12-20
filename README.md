# craft-ui

[English](README.en.md) · [Changelog](CHANGELOG.md)

面向前端工程师与 AI Coding Agent 的**库优先（Library-First）UI、人机交互与物理动效工程插件套件**（支持 **React / Vue 3 / 原生 CSS & Tailwind**）。

核心理念只有一条：**别再让 Agent 手搓丑陋生硬的抽屉、假通知栈、死板数字滚动和虚线上传框。** `craft-ui` 内置 **34 个 GitHub 实核 MIT / Apache-2.0 顶级开源人机交互与动效库路由表（`recommend-motion.mjs`）**，引导 Agent 按项目技术栈自动拉取真正的开源交互原语、100% 换皮贴合项目 `DESIGN.md` Token，再通过 **自动 `PostToolUse` 24 规则 Lint Hook + 独立只读 `craft-critic` 审查子代理 + Playwright `0.1x` CSS/JS 慢放与真 DOM WCAG 对比度验收**卡死交付质量。

---

## 为什么是“库优先 + 换皮”？（Law #0）

直接让大模型从零手写交互组件，几乎注定做出廉价感；而直接照搬开源组件不换皮，则会拼成“四不像”。`craft-ui` 把整个链路拆成强制闭环：

1. **自动识别项目技术栈并匹配 GitHub 开源库**：运行 `recommend-motion.mjs` 读取当前项目 `package.json`（React / Vue 3 / 已装依赖），按交互场景精确推荐 MIT / Apache-2.0 开源库与 CLI 拉取命令。
2. **Pull & Re-Skin 贴合 `DESIGN.md`**：拉下源码或装完库后，立刻剥离第三方默认霓虹色、阴影与写死时长，全部映射到项目自身的 `DESIGN.md` 语义 Token 与统一弹簧物理参数。
3. **硬机制卡死不漂移**：`PostToolUse` 自动扫违规、Playwright `0.1x` 慢放查首帧跳动与中途打断、真 DOM 算 WCAG 2.1 对比度、只读 `craft-critic` 看图下判决（`SHIP | POLISH | REWRITE`）。

---

## 精选 GitHub 开源人机交互与动效生态（34 个实核 MIT / Apache-2.0 仓库）

完整目录与安装/换皮规范见 [skills/craft-ui/references/open-source-motion-stack.md](skills/craft-ui/references/open-source-motion-stack.md) 及机器可读注册表 [skills/craft-ui/registry/oss-stack.json](skills/craft-ui/registry/oss-stack.json)（另含 4 个非纯 MIT 协议警示库如 `react-bits` / `GSAP` 的商用避坑说明）。

| 交互场景 | React 首选开源库 | Vue 3 首选开源库 | 解决什么人机交互质感 |
| --- | --- | --- | --- |
| **物理弹簧 / 共享元素** | [motiondivision/motion](https://github.com/motiondivision/motion) (MIT) | [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) (MIT) | 真实弹簧惯性、`layoutId` 共享元素飞行、可打断布局重排 |
| **克制大厂微交互** | [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) · [educlopez/smoothui](https://github.com/educlopez/smoothui) · [cosscom/ui](https://github.com/cosscom/ui) (MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) (MIT) | 变形弹窗、灵动岛、磁性按钮、高光卡片、高质感表单控件 |
| **高冲击动效积木** | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) · [shadcnblocks/kibo](https://github.com/shadcnblocks/kibo) (MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) (MIT) | macOS Dock、流光边框、动态列表、Bento 展板、工作区积木 |
| **AI 对话 / 提示词交互** | [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) · [educlopez/smoothui](https://github.com/educlopez/smoothui) (MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) + [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) (MIT) | AI 输入舱、动态搜索条、Siri/AI 光球、流式对话交互 |
| **手调动态 SVG 图标** | [pqoqubbw/icons](https://github.com/pqoqubbw/icons) (`lucide-animated`, MIT) | [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) (MIT) | 350+ 弹簧微动效图标（复制变勾、铃铛轻晃、发送起飞） |
| **速度感应底部抽屉** | [emilkowalski/vaul](https://github.com/emilkowalski/vaul) (MIT) | [unovue/vaul-vue](https://github.com/unovue/vaul-vue) (MIT) | iOS 级橡皮筋拖拽、甩手关闭、背景缩放退让 |
| **景深堆叠通知** | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) (MIT) | [xiaoluoboding/vue-sonner](https://github.com/xiaoluoboding/vue-sonner) (MIT) | 叠层景深、悬停展开、滑动消除、Promise 态变形与撤销按钮 |
| **滚轮数字 / 报价** | [barvian/number-flow](https://github.com/barvian/number-flow) (`@number-flow/react`, MIT) | [barvian/number-flow](https://github.com/barvian/number-flow) (`@number-flow/vue`, MIT) | Apple 级柱面数字滚轮（价格切换、实时余额、统计计数） |
| **命令面板 / 无障碍底座** | [dip/cmdk](https://github.com/dip/cmdk) · [mui/base-ui](https://github.com/mui/base-ui) · [radix-ui/primitives](https://github.com/radix-ui/primitives) (MIT) | [unovue/reka-ui](https://github.com/unovue/reka-ui) · [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue) (MIT) | 零延迟 `⌘K` 命令面板、自动定位源点弹窗、键盘焦点管理 |
| **拖拽排序 / 文件上传** | [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) · [sadmann7/diceui](https://github.com/sadmann7/diceui) · [react-dropzone/react-dropzone](https://github.com/react-dropzone/react-dropzone) (MIT) | [formkit/drag-and-drop](https://github.com/formkit/drag-and-drop) (MIT) | 1:1 跟手拖拽排序、看板、文件上传状态机 |
| **列表自动重排 / 轮播 / 引导** | [formkit/auto-animate](https://github.com/formkit/auto-animate) · [davidjerleke/embla-carousel](https://github.com/davidjerleke/embla-carousel) · [nilbuild/driver.js](https://github.com/nilbuild/driver.js) (MIT) | 全部跨框架支持 (MIT) | 一行代码列表增删重排、丝滑触摸轮播、SVG 聚光灯新手引导 |
| **惯性滚动 / GPU 着色器 / 3D** | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) · [paper-design/shaders](https://github.com/paper-design/shaders) (Apache-2.0) · [shuding/cobe](https://github.com/shuding/cobe) · [juliangarnier/anime](https://github.com/juliangarnier/anime) (MIT) | Lenis · COBE · Anime.js · [Tresjs/tres](https://github.com/Tresjs/tres) (MIT) | 阻尼惯性滚动、WebGL 流体/液态金属背景、`<5KB` 3D 地球、SVG 路径变形 |

---

## 硬核工程机制（不是“纯提示词合集”）

| 层级 | 组件 | 解决什么断层 |
| --- | --- | --- |
| **开源动效路由器** | [recommend-motion.mjs](skills/craft-ui/scripts/recommend-motion.mjs) + [registry/oss-stack.json](skills/craft-ui/registry/oss-stack.json) | 自动读项目 `package.json` 识别 React/Vue 3 与已装包，按需求输出准确 MIT/Apache-2.0 GitHub 仓库、CLI 拉取命令与换皮约束；CI 自动校验 34 个库元数据完整性。 |
| **自动硬刹车 Hook** | `hooks.json`（Antigravity）、`hooks/hooks.json`（Claude Code）、[hooks/post_edit_audit.mjs](hooks/post_edit_audit.mjs) | Agent 每次改完 `.vue`/`.tsx`/`.jsx`/`.css`/`.scss`/`.html` 自动执行 24 条确定性规则；违规直接回注上下文要求立改，彻底杜绝口头约束漂移。 |
| **独立只读视觉审查** | [agents/craft-critic.md](agents/craft-critic.md)（`tools: Read, Grep, Glob`） | 无法改代码、不写客套话；明确否决“该用开源库却手搓廉价替代品”的偷懒实现；强制检查实机截图与 `report.html`，输出可解析 `VERDICT: SHIP \| POLISH \| REWRITE`（禁止被拒后自放行）。 |
| **老项目设计契约抽取** | [init-design-md.mjs](skills/craft-ui/scripts/init-design-md.mjs)（`craft init`） | 扫描任意现有 React/Vue/Tailwind 仓库，自动提取已装库、CSS 变量、动效时长/曲线、深浅模式与可复用组件清单生成 `DESIGN.md`。 |
| **24 条零依赖 Linter** | [audit-ui-craft.mjs](skills/craft-ui/scripts/audit-ui-craft.mjs) | 抓 `transition: all`、`scale(0)`、`ease-in`、`bounce > 0`、布局 `@keyframes`、未隔离触屏 `:hover`、缺失 `:not(:disabled)`、Tailwind 魔法值（`p-[13px]`/`text-[#333]`）、`z-[9999]`、按钮缺 `type`、纯图标按钮缺 `aria-label`、Vue `whileTap` 误用与 `AnimatePresence mode="wait"`。 |
| **真浏览器 0.1x + WCAG** | [verify-motion.mjs](skills/craft-ui/scripts/verify-motion.mjs) | 跑桌面浅/深色（含亮度 `< 0.25` 断言）与手机 `390×844` 减弱动态模式；**同时减速 CSS/WAAPI（CDP）与 JS 弹簧（虚拟 `rAF` 时钟）至 `0.1x`**；数值校验中途打断回弹；实算 DOM **WCAG 2.1 对比度**与移动端热区；支持 `--storage-state` 登录态与 `--drag-from`/`--drag-to` 拖拽抓帧；自动输出单页 `<out>/report.html`。 |
| **可运行 Eval 评测集** | [evals/cases.json](evals/cases.json) + [evals/run_evals.mjs](evals/run_evals.mjs) | 隔离沙箱实测 Antigravity/Claude Code Hook 子进程、`init-design-md`、v0.2 规则、React/Vue 开源库推荐与多宿主清单一致性（未接入 LLM 的主观用例诚实标 `UNGRADED`）。 |

---

## 指令模式

| 口令 | 用途 | 写入权限 |
| --- | --- | --- |
| `craft init` | 扫描当前前端仓库，自动抽取并生成项目专属 `DESIGN.md` 契约 | 写 `DESIGN.md` 草案 |
| `craft stack` | 按当前项目框架与交互需求，推荐精确的 MIT/Apache-2.0 GitHub 开源库与拉取命令 | **只读** |
| `craft build` / `craft polish` | 完整 6 步闭环（摸底 → 开源库选型 → 拉取并按 `DESIGN.md` 换皮 → 24 规则 Lint → 真浏览器验收 → `craft-critic`） | 正常改代码 |
| `craft animate` | 为扁平/生硬页面引入真正的开源物理交互原语（`motion-primitives`、`inspira-ui`、`vaul`、`sonner`、`number-flow`、`lucide-animated`、`paper-shaders`）并做 `0.1x` 验收 | 正常改代码 |
| `craft audit` | 静态 24 条 Lint + 真浏览器 WCAG 对比度 / 热区 / 离屏循环动画体检 | **只读** |
| `craft critique` | 拉起只读 `craft-critic` 对实拍截图与 `report.html` 出具 `SHIP / POLISH / REWRITE` 判决 | **只读** |
| `craft learn` | 把你在评审中指出的视觉/手感纠偏沉淀回项目 `DESIGN.md` | 确认后更新 `DESIGN.md` |

---

## 安装方式

### 1. 完整插件模式（启用 `PostToolUse` 自动 Hook + `craft-critic` 只读子代理 + Skill）

- **Antigravity**：整包放入 `~/.gemini/config/plugins/craft-ui/`（生效 `skills/craft-ui/` + 根目录 `hooks.json`）。
- **Claude Code**：`/plugin marketplace add ksk2kk/craft-ui` 后 `/plugin install craft-ui@craft-ui`（生效 `skills/craft-ui/` + `agents/craft-critic.md` 只读锁 + `hooks/hooks.json`）。
- **Cursor**：通过插件目录挂载 `.cursor-plugin/`（生效 `skills/craft-ui/`）。

### 2. 仅复制单 Skill（零 CLI 依赖，全平台通用）

```bash
git clone https://github.com/ksk2kk/craft-ui.git
mkdir -p ~/.agents/skills && cp -R craft-ui/skills/craft-ui ~/.agents/skills/
```

---

## 常用命令

```bash
# 1. 按项目框架与交互需求匹配 GitHub 开源动效与人机交互库
node skills/craft-ui/scripts/recommend-motion.mjs --list
node skills/craft-ui/scripts/recommend-motion.mjs --need drawer,toast,odometer,micro-interactions /path/to/your-app
node skills/craft-ui/scripts/recommend-motion.mjs --framework vue --need animated-blocks,drawer,toast

# 2. 为现有项目自动抽取 DESIGN.md 契约
node skills/craft-ui/scripts/init-design-md.mjs /path/to/your-app --out DESIGN.md

# 3. 运行零依赖 24 规则 Lint（支持 --tokens / --opt-out / --json）
node skills/craft-ui/scripts/audit-ui-craft.mjs src/

# 4. 运行 Playwright 真浏览器 + 0.1x CSS/JS 慢放 + 中途打断 + WCAG 对比度 + 生成 report.html
node skills/craft-ui/scripts/verify-motion.mjs \
  --url http://127.0.0.1:5173/ \
  --out /tmp/craft-ui-review \
  --wait-for '[data-testid="app-ready"]' \
  --click '[role="tab"]:nth-of-type(2)' \
  --interrupt-click '[role="tab"]:nth-of-type(1)' \
  --track '[data-testid="tab-indicator"]' \
  --expect-dark --fail-on-dom-audit

# 5. 运行本仓库全套验证（单测 + Eval + Skill 完整性 + 开源注册表校验）
npm test && npm run eval && npm run check:skill && npm run check:registry
```

## 开源协议

[MIT](LICENSE) © 2026 ksk2kk
