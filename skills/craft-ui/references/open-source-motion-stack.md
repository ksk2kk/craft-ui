# Open-Source Motion & HCI Interaction Catalog (GitHub-Verified)

## Law #0: Never Hand-Roll What Battle-Tested Open Source Already Perfected

**Hand-coding a raw CSS/JS imitation of a mobile velocity drawer, stacked notification deck, odometer counter, command palette, sortable list, animated icon set, or WebGL shader almost always feels cheap, stiff, and broken on edge cases (iOS Safari rubberband, touch cancel, focus traps, RTL, screen readers).**

Before writing ANY interactive UI or animation, run the project-aware recommender CLI against the user's repo:

```bash
node skills/craft-ui/scripts/recommend-motion.mjs --need drawer,toast,odometer,micro-interactions .
node skills/craft-ui/scripts/recommend-motion.mjs --list
```

All 28 primary repositories below were verified via GitHub API on `2026-12-20` for **permissive commercial-safe licenses (`MIT` / `Apache-2.0` / `ISC`)** and active maintenance. Machine-readable source of truth: [registry/oss-stack.json](../registry/oss-stack.json).

---

## 1. Interaction Need → Best Open-Source GitHub Repositories

| Interaction Need | React Best-in-Class (GitHub · License) | Vue 3 Best-in-Class (GitHub · License) | Why Never Hand-Roll It |
| --- | --- | --- | --- |
| **Spring Physics & Shared `layoutId`** | [motiondivision/motion](https://github.com/motiondivision/motion) (`37k★`, MIT) | [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) (`2.2k★`, MIT) | Real velocity-preserving spring interruption, FLIP layout flights, `popLayout` reflow. |
| **App Micro-Interactions (Tabs, Morphing Dialogs, Magnetic Controls)** | [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) (`7.2k★`, MIT) · [educlopez/smoothui](https://github.com/educlopez/smoothui) (`1.1k★`, MIT) · [cosscom/ui](https://github.com/cosscom/ui) (`11.3k★`, MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) (`5.1k★`, MIT) · [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue) (`10.9k★`, MIT) | Hand-tuned spring presets, magnetic docks, Dynamic Islands, morphing cards ready via CLI. |
| **Showcase / Hero / Bento Blocks** | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) (`24.3k★`, MIT) · [shadcnblocks/kibo](https://github.com/shadcnblocks/kibo) (`4k★`, MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) (`5.1k★`, MIT) | 150+ source-owned animated beams, marquees, docks, bento grids, and rich blocks. |
| **AI Chat / Agent Prompt Micro-UX** | [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) (`2.5k★`, MIT) · [educlopez/smoothui](https://github.com/educlopez/smoothui) (`1.1k★`, MIT) · [shadcnblocks/kibo](https://github.com/shadcnblocks/kibo) (`4k★`, MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) + [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) | Siri-style orbs, prompt morphs, AI streaming thread primitives, action search bars. |
| **Animated Micro-Interaction Icons** | [pqoqubbw/icons](https://github.com/pqoqubbw/icons) (`8.4k★`, MIT · `lucide-animated.com`) | SVG + [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) / [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) | 350+ handcrafted spring-animated Lucide icons pulled individually via shadcn CLI. |
| **iOS Velocity Bottom Sheet / Mobile Drawer** | [emilkowalski/vaul](https://github.com/emilkowalski/vaul) (`8.9k★`, MIT) | [unovue/vaul-vue](https://github.com/unovue/vaul-vue) (`500★`, MIT) | Real touch drag velocity flick dismiss, rubberband detents, and `shouldScaleBackground`. |
| **Stacked Toast Deck** | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) (`13.5k★`, MIT) | [xiaoluoboding/vue-sonner](https://github.com/xiaoluoboding/vue-sonner) (`1.5k★`, MIT) | Depth-scaled toast stack, hover fan-out, swipe-to-dismiss, promise loading→success morph. |
| **Odometer Rolling Prices & Metrics** | [barvian/number-flow](https://github.com/barvian/number-flow) (`7.9k★`, MIT · `@number-flow/react`) | [barvian/number-flow](https://github.com/barvian/number-flow) (`7.9k★`, MIT · `@number-flow/vue`) | Cylindrical digit reels with `Intl.NumberFormat`, accessibility, and reduced-motion built in. |
| **Command Palette (`⌘K`)** | [dip/cmdk](https://github.com/dip/cmdk) (`13.4k★`, MIT) | [unovue/reka-ui](https://github.com/unovue/reka-ui) Combobox/Listbox (`7k★`, MIT) | Instant fuzzy keyboard filtering and nested page navigation with zero animation bloat. |
| **Accessible Overlays & Popovers** | [mui/base-ui](https://github.com/mui/base-ui) (`11.7k★`, MIT) · [radix-ui/primitives](https://github.com/radix-ui/primitives) (`19.8k★`, MIT) | [unovue/reka-ui](https://github.com/unovue/reka-ui) (`7k★`, MIT) | Focus trap, Escape stack, portal layering, exact `--radix-popper-transform-origin` / `--reka-popper-transform-origin`. |
| **Drag, Sort, Kanban & File Drop** | [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) (`18k★`, MIT) · [sadmann7/diceui](https://github.com/sadmann7/diceui) (`2.1k★`, MIT) · [react-dropzone/react-dropzone](https://github.com/react-dropzone/react-dropzone) (`11k★`, MIT) | [formkit/drag-and-drop](https://github.com/formkit/drag-and-drop) (`2k★`, MIT) · [formkit/auto-animate](https://github.com/formkit/auto-animate) (`14k★`, MIT) | Keyboard-accessible sorting, multi-container collision, bulletproof MIME/size drag states. |
| **One-Line List Reflow** | [formkit/auto-animate](https://github.com/formkit/auto-animate) (`14k★`, MIT) | [formkit/auto-animate](https://github.com/formkit/auto-animate) (`14k★`, MIT) | Instant smooth insert/delete/reorder reflow with automatic reduced-motion disabling. |
| **Damped Smooth Scroll & Carousels** | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) (`17.9k★`, MIT) · [davidjerleke/embla-carousel](https://github.com/davidjerleke/embla-carousel) (`8.6k★`, MIT) | Same (`lenis` + `embla-carousel-vue`) | Authentic inertial physics without hijacking sticky headers or native modals (`data-lenis-prevent`). |
| **Spotlight Onboarding Tours** | [nilbuild/driver.js](https://github.com/nilbuild/driver.js) (`27.4k★`, MIT) | [nilbuild/driver.js](https://github.com/nilbuild/driver.js) (`27.4k★`, MIT) | Smooth SVG cutout spotlight walkthroughs with zero framework lock-in. |
| **GPU Shaders, 3D & Vector State Machines** | [paper-design/shaders](https://github.com/paper-design/shaders) (`4.2k★`, Apache-2.0) · [shuding/cobe](https://github.com/shuding/cobe) (`6.1k★`, MIT) · [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) (`1.1k★`, MIT) | [Tresjs/tres](https://github.com/Tresjs/tres) (`3.8k★`, MIT) · [shuding/cobe](https://github.com/shuding/cobe) (`6.1k★`, MIT) · [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) | Liquid metal, mesh gradients, <5KB 3D globes, and interactive vector AI state machines. |
| **SVG Morphing & Timelines** | [juliangarnier/anime](https://github.com/juliangarnier/anime) (`76.2k★`, MIT) | [juliangarnier/anime](https://github.com/juliangarnier/anime) (`76.2k★`, MIT) | SVG path morphing, stroke draw, text splitting, and timeline choreography. |

---

## 2. The 5-Step "Pull & Re-Skin" Protocol (Zero Frankenstein UI)

Pulling raw open-source components without re-skinning creates a tacky stitched-together look. Always execute these 5 steps in order:

1. **Detect & Pick**: Run `node skills/craft-ui/scripts/recommend-motion.mjs --need <categories> <project-dir>`. Never invent a new library if an equivalent is already installed in `package.json`.
2. **Pull Real Source (Prefer Registry CLI)**:
   - React: `npx shadcn@latest add @motion-primitives/<name>`, `@magicui/<name>`, `@smoothui/<name>`, `@kokonutui/<name>`, `@diceui/<name>`, or `https://lucide-animated.com/r/<icon>.json`.
   - Vue 3: `npx shadcn-vue@latest add <name>` / Inspira UI source + `motion-v` / `vaul-vue` / `vue-sonner` / `@number-flow/vue`.
3. **Strip Demo Neon & Bind `DESIGN.md` Tokens**:
   - Delete demo purple/cyan gradients, hardcoded `#hex` colors, `p-[13px]` magic values, and arbitrary `duration-[...]`.
   - Map every surface, hairline border, focus ring, shadow, and accent wash strictly to your project's `tokens.css` variables.
4. **Normalize Physics & Accessibility**:
   - Align spring parameters across every pulled component (`{ type: 'spring', duration: 0.34-0.4, bounce: 0 }`; `bounce > 0` allowed on drag flick release only).
   - Wrap feature roots in `<MotionConfig reducedMotion="user">` / `<MotionConfig reduced-motion="user">`, pause shaders/marquees offscreen with `IntersectionObserver`, and add `data-lenis-prevent` on scrollable overlays.
5. **Audit & Verify in Real Chrome**:
   - Run `audit-ui-craft.mjs` on pulled & re-skinned files (0 violations) and `verify-motion.mjs --expect-dark` to inspect Light, Dark, Mobile `390×844`, `0.1x` slow-mo frames, mid-flight interruption, and WCAG 2.1 contrast.

---

## 3. Minimal Wiring Examples (Using Real OSS Libraries)

### Velocity Mobile Drawer (`vaul` in React / `vaul-vue` in Vue 3)

```tsx
import type { ReactNode } from 'react'
import { Drawer } from 'vaul'

export function TactileSheet({ open, onOpenChange, title, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} shouldScaleBackground>
      <Drawer.Portal>
        <Drawer.Overlay className="ui-sheet-scrim" />
        <Drawer.Content className="ui-sheet-panel">
          <div className="ui-sheet-handle" aria-hidden="true" />
          <Drawer.Title className="ui-sheet-title">{title}</Drawer.Title>
          <div className="ui-sheet-scroll">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
```

### Cylindrical Odometer Prices (`@number-flow/react` & `@number-flow/vue`)

```tsx
import NumberFlow from '@number-flow/react'

export function LivePrice({ amount, currency = 'USD' }: { amount: number; currency?: string }) {
  return (
    <span className="ui-price-tabular">
      <NumberFlow value={amount} format={{ style: 'currency', currency, maximumFractionDigits: 0 }} />
    </span>
  )
}
```

```vue
<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
defineProps<{ amount: number }>()
</script>

<template>
  <span class="ui-price-tabular">
    <NumberFlow :value="amount" :format="{ style: 'currency', currency: 'CNY', maximumFractionDigits: 0 }" />
  </span>
</template>
```

### Accessible Smooth Scroll (`lenis`)

```ts
import Lenis from 'lenis'

export function mountAccessibleLenis(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const lenis = new Lenis({ duration: 1.05, smoothWheel: true })
  let rafId = 0
  const tick = (time: number) => {
    lenis.raf(time)
    rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(rafId)
    lenis.destroy()
  }
}
```

---

## 4. License Caution Watch-List (Verify Before Commercial Use)

| Repo | Stars | License Status | Guidance |
| --- | --- | --- | --- |
| `DavidHDev/react-bits` | 54.6k★ | Custom / Commons Clause terms | Great shader/text inspiration; check commercial terms before copying into paid SaaS products. |
| `DavidHDev/vue-bits` | 4.7k★ | Custom / Commons Clause terms | Prefer pure-MIT `unovue/inspira-ui` + `motion-v` for commercial Vue apps. |
| `imskyleen/animate-ui` | 5.4k★ | MIT + Commons Clause | Prefer pure-MIT `ibelick/motion-primitives` or `educlopez/smoothui`. |
| `greensock/GSAP` | 32.6k★ | Custom Webflow/GSAP license (non-SPDX) | Free for standard commercial websites; review terms for white-label SaaS builders. |
