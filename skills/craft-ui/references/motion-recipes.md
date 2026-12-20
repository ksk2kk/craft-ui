# Physical Motion Recipes (CSS / React `motion` / Vue `motion-v`)

Every CSS, React (`tsx`), and Vue (`vue`) recipe below is mechanically verified against `scripts/audit-ui-craft.mjs` with zero violations. Check `package.json` first and prefer the cheapest tool that carries the physics.

---

## 1. Surface-Wide `<MotionConfig>` (Shared Spring Family + Reduced Motion)

Wrap a feature root once so children inherit one spring family and automatic OS reduced-motion gating.

### React (`motion/react`)

```tsx
import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'

export function SurfaceMotionRoot({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
    >
      {children}
    </MotionConfig>
  )
}
```

### Vue 3 (`motion-v`)

```vue
<script setup lang="ts">
import { MotionConfig } from 'motion-v'
</script>

<template>
  <MotionConfig
    reduced-motion="user"
    :transition="{ type: 'spring', duration: 0.4, bounce: 0 }"
  >
    <slot />
  </MotionConfig>
</template>
```

> CSS `@media (prefers-reduced-motion: reduce)` **never reaches JS-driven `motion.*` elements**. `<MotionConfig reducedMotion="user">` disables transform/layout motion while keeping opacity. Whenever animating `filter: blur(...)`, ALSO branch on `useReducedMotion()`.
> **Vue `Ref<boolean>` trap**: `useReducedMotion()` in Vue returns a `Ref<boolean>` — inside `<script setup>`, always read `reduce.value`.

---

## 2. Tactile Button Press (Instant Pointer-Down)

```css
.ui-btn {
  user-select: none;
  transition:
    transform var(--ui-dur-fast) var(--ui-ease-out),
    background-color var(--ui-dur-fast) var(--ui-ease-out);
}
.ui-btn:not(:disabled):active {
  transform: scale(0.96);
}
@media (hover: hover) and (pointer: fine) {
  .ui-btn:not(:disabled):hover {
    background-color: var(--ui-hover);
  }
}
```

### React (`whileTap`) vs Vue (`:while-press`)

```tsx
import type { ReactNode } from 'react'
import { motion } from 'motion/react'

export function TactileButton({ disabled, children, onClick }: { disabled?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
      onClick={onClick}
    >
      {children}
    </motion.button>
  )
}
```

```vue
<script setup lang="ts">
import { motion } from 'motion-v'
defineProps<{ disabled?: boolean }>()
</script>

<template>
  <motion.button
    type="button"
    :while-press="disabled ? undefined : { scale: 0.96 }"
    :transition="{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }"
    :disabled="disabled"
  >
    <slot />
  </motion.button>
</template>
```

---

## 3. Origin-Anchored Popover / Dropdown (`Radix UI` & `reka-ui`)

> **Critical presence trap**: Both Radix UI and `reka-ui` internal `usePresence` only detect CSS `animationName` / `animationend`. A plain CSS `transition` on `[data-state="closed"]` will unmount immediately without animating a single frame. Always pair `forceMount` (`force-mount`) with `<AnimatePresence>` or Vue `<Transition>`.

### Zero-dep Interruptible Vue `<Transition>` + `reka-ui`

```vue
<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { ref } from 'vue'
const open = ref(false)
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child><slot name="trigger" /></PopoverTrigger>
    <PopoverPortal>
      <Transition name="ui-pop">
        <PopoverContent v-if="open" force-mount class="ui-pop-panel">
          <slot />
        </PopoverContent>
      </Transition>
    </PopoverPortal>
  </PopoverRoot>
</template>
```

```css
.ui-pop-panel {
  transform-origin: var(--reka-popper-transform-origin, var(--radix-popper-transform-origin));
}
.ui-pop-enter-active {
  transition:
    opacity var(--ui-dur-base) var(--ui-ease-out),
    transform var(--ui-dur-base) var(--ui-ease-out);
}
.ui-pop-leave-active {
  pointer-events: none;
  transition:
    opacity var(--ui-dur-fast) var(--ui-ease-out),
    transform var(--ui-dur-fast) var(--ui-ease-out);
}
.ui-pop-enter-from,
.ui-pop-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
```

### React + Radix UI + `motion`

```tsx
import type { ReactNode } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export function OriginPopover({ open, onOpenChange, trigger, children }: {
  open: boolean
  onOpenChange: (v: boolean) => void
  trigger: ReactNode
  children: ReactNode
}) {
  const reduce = useReducedMotion()
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content sideOffset={6} asChild>
              <motion.div
                className="ui-pop-panel"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0, pointerEvents: 'none' } : { opacity: 0, scale: 0.97, pointerEvents: 'none' }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              >
                {children}
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  )
}
```

---

## 4. Contextual Icon Cross-Fade (`Copy -> Check`, `Play -> Pause`)

Use `scale: 0.25 -> 1`, `opacity: 0 -> 1`, `filter: blur(4px) -> 0px` inside a fixed-size `position: relative` slot. Under reduced motion, switch from spring+blur to a crisp `0.15s` opacity fade.

### Zero-dep CSS Variant (Zero Layout Shift)

```css
.ui-icon-stack {
  display: inline-grid;
  place-items: center;
}
.ui-icon-layer {
  grid-area: 1 / 1;
  transition:
    opacity var(--ui-dur-base) var(--ui-ease-out),
    transform var(--ui-dur-base) var(--ui-ease-out),
    filter var(--ui-dur-base) var(--ui-ease-out);
}
.ui-icon-layer.is-hidden {
  opacity: 0;
  transform: scale(0.25);
  filter: blur(4px);
}
@media (prefers-reduced-motion: reduce) {
  .ui-icon-layer.is-hidden {
    transform: none;
    filter: none;
  }
}
```

### Vue 3 (`motion-v`)

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { AnimatePresence, motion, useReducedMotion } from 'motion-v'
import { Check, Copy } from '@lucide/vue'

defineProps<{ copied: boolean }>()
const reduce = useReducedMotion()
const hidden = computed(() => (reduce.value ? { opacity: 0 } : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }))
const shown = computed(() => (reduce.value ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }))
const swapTransition = computed(() =>
  reduce.value ? { duration: 0.15 } : { type: 'spring' as const, duration: 0.3, bounce: 0 },
)
</script>

<template>
  <span class="ui-icon-slot">
    <AnimatePresence :initial="false" mode="popLayout">
      <motion.span
        :key="copied ? 'check' : 'copy'"
        class="ui-icon-inline"
        :initial="hidden"
        :animate="shown"
        :exit="hidden"
        :transition="swapTransition"
      >
        <Check v-if="copied" :size="14" />
        <Copy v-else :size="14" />
      </motion.span>
    </AnimatePresence>
  </span>
</template>
```

---

## 5. Shared-Element Tab / Segmented Control (`layoutId`)

Give every tab group a **unique** `groupId` so two tab controls on the same screen never fly into each other.

### React (`motion/react`)

```tsx
import { motion } from 'motion/react'

export function SegmentedTabs({ groupId, active, tabs, onSelect }: {
  groupId: string
  active: string
  tabs: Array<{ value: string; label: string }>
  onSelect: (value: string) => void
}) {
  return (
    <div role="tablist" className="ui-seg">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active === tab.value}
          className="ui-seg-btn"
          onClick={() => onSelect(tab.value)}
        >
          {active === tab.value && (
            <motion.span
              layoutId={groupId}
              className="ui-seg-thumb"
              transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
            />
          )}
          <span className="ui-seg-label">{tab.label}</span>
        </button>
      ))}
    </div>
  )
}
```

### Vue 3 (`motion-v`)

```vue
<script setup lang="ts">
import { motion } from 'motion-v'
defineProps<{ groupId: string; active: string; tabs: Array<{ value: string; label: string }> }>()
const emit = defineEmits<{ select: [value: string] }>()
</script>

<template>
  <div role="tablist" class="ui-seg">
    <button
      v-for="tab in tabs"
      :key="tab.value"
      type="button"
      role="tab"
      :aria-selected="active === tab.value"
      class="ui-seg-btn"
      @click="emit('select', tab.value)"
    >
      <motion.span
        v-if="active === tab.value"
        :layout-id="groupId"
        class="ui-seg-thumb"
        :transition="{ type: 'spring', duration: 0.4, bounce: 0 }"
      />
      <span class="ui-seg-label">{{ tab.label }}</span>
    </button>
  </div>
</template>
```

---

## 6. Accessible Thumbnail-to-Lightbox Morph (`layoutId` + Headless Dialog)

Three strict rules for shared-element `layoutId` flights:
1. **Leave `initial` and `exit` OFF the `layoutId` element** (they fight the shared flight).
2. **Keep the origin mounted behind the dialog** so closing flies cleanly back to its exact thumbnail rect.
3. **Wrap with an accessible Dialog (`Radix` / `reka-ui`)** with `forceMount` and `pointerEvents: 'none'` on scrim exit.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot } from 'reka-ui'
import { AnimatePresence, motion } from 'motion-v'

const props = defineProps<{ id: string; src: string; alt: string }>()
const open = ref(false)
</script>

<template>
  <motion.button
    type="button"
    :layout-id="`photo-${props.id}`"
    :animate="{ borderRadius: '14px' }"
    class="ui-photo-btn"
    @click="open = true"
  >
    <img :src="props.src" :alt="props.alt" class="ui-photo-img" />
  </motion.button>

  <DialogRoot v-model:open="open">
    <DialogPortal>
      <AnimatePresence>
        <DialogOverlay v-if="open" force-mount as-child>
          <motion.div
            class="ui-scrim"
            :initial="{ opacity: 0 }"
            :animate="{ opacity: 1 }"
            :exit="{ opacity: 0, pointerEvents: 'none' }"
            :transition="{ duration: 0.18 }"
          />
        </DialogOverlay>
      </AnimatePresence>
      <AnimatePresence>
        <DialogContent v-if="open" force-mount as-child>
          <motion.div
            :layout-id="`photo-${props.id}`"
            :animate="{ borderRadius: '18px' }"
            :transition="{ type: 'spring', duration: 0.4, bounce: 0 }"
            class="ui-lightbox-card"
          >
            <img :src="props.src" :alt="props.alt" class="ui-lightbox-img" />
          </motion.div>
        </DialogContent>
      </AnimatePresence>
    </DialogPortal>
  </DialogRoot>
</template>
```

---

## 7. List Layout Reflow (`<AnimatePresence mode="popLayout">`)

Parent container MUST have `position: relative` so popping items leave layout cleanly while siblings glide into place.

```tsx
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export function AnimatedList({ items }: { items: Array<{ id: string; title: string }> }) {
  const reduce = useReducedMotion()
  return (
    <div className="ui-list-wrap">
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => (
          <motion.article
            key={item.id}
            layout="position"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
            transition={{
              default: { type: 'spring', duration: 0.3, bounce: 0 },
              layout: { type: 'spring', duration: 0.4, bounce: 0 },
              opacity: { duration: 0.15 },
            }}
          >
            {item.title}
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  )
}
```

---

## 8. Measured Height Container (`ResizeObserver` `offsetHeight`)

Never animate `height: auto`. Measure an inner wrapper via `offsetHeight` (NOT `getBoundingClientRect()`, which lies while an ancestor scales), set `initial={false}` so mount never snaps from `0`, and disconnect on unmount.

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { motion } from 'motion-v'

const innerRef = ref<HTMLElement | null>(null)
const heightPx = ref<number | 'auto'>('auto')
let ro: ResizeObserver | null = null

onMounted(() => {
  if (!innerRef.value || typeof ResizeObserver === 'undefined') return
  ro = new ResizeObserver(() => {
    if (innerRef.value) heightPx.value = innerRef.value.offsetHeight
  })
  ro.observe(innerRef.value)
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <motion.div
    class="ui-height-outer"
    :initial="false"
    :animate="{ height: heightPx }"
    :transition="{ type: 'spring', duration: 0.3, bounce: 0 }"
  >
    <div ref="innerRef"><slot /></div>
  </motion.div>
</template>
```

---

## 9. Hold-to-Confirm Destructive Action (Asymmetric Timing)

Slow linear progress while deciding (`var(--ui-dur-hold)` = `2000ms`), instant ease-out cancel on release. Add `.ui-keep-motion` so reduced-motion users still see honest progress fill.

```css
.ui-hold-fill {
  clip-path: inset(0 100% 0 0);
  transition: clip-path var(--ui-dur-base) var(--ui-ease-out);
}
.ui-hold-btn:not(:disabled):active .ui-hold-fill {
  clip-path: inset(0 0 0 0);
  transition: clip-path var(--ui-dur-hold) linear;
}
```

---

## 10. Magnetic Proximity Dropzone (`useMotionValue` + `useSpring`)

Avoid dashed boxes + `hover:scale(1.02)`. Use `dragenter`/`dragleave` depth counting (prevents child flicker) + independent X/Y `useSpring` (`bounce: 0`) so dragging near the target smoothly pulls the icon without per-frame framework re-renders:

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion-v'

const emit = defineEmits<{ pickFile: [file: File] }>()
const zoneRef = ref<HTMLElement | null>(null)
const isOver = ref(false)
const reduce = useReducedMotion()
let dragDepth = 0

const rawIconX = useMotionValue(0)
const rawIconY = useMotionValue(0)
const iconX = useSpring(rawIconX, { duration: 0.3, bounce: 0 })
const iconY = useSpring(rawIconY, { duration: 0.3, bounce: 0 })

function pullToward(clientX: number, clientY: number) {
  if (reduce.value || !zoneRef.value) return
  const r = zoneRef.value.getBoundingClientRect()
  const dx = clientX - (r.left + r.width / 2)
  const dy = clientY - (r.top + r.height / 2)
  const dist = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2))
  if (dist > 220) {
    rawIconX.set(0)
    rawIconY.set(0)
    return
  }
  const strength = 1 - dist / 220
  rawIconX.set(Math.max(-6, Math.min(6, (dx / (r.width / 2)) * 6 * strength)))
  rawIconY.set(Math.max(-6, Math.min(6, (dy / (r.height / 2)) * 6 * strength)))
}

function onWinDragOver(e: DragEvent) {
  if (e.dataTransfer?.types?.includes('Files')) pullToward(e.clientX, e.clientY)
}
function resetAll() {
  dragDepth = 0
  isOver.value = false
  rawIconX.set(0)
  rawIconY.set(0)
}
function onDragEnter(e: DragEvent) {
  e.preventDefault()
  dragDepth += 1
  isOver.value = true
}
function onDragLeave(e: DragEvent) {
  e.preventDefault()
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) resetAll()
}
function onDrop(e: DragEvent) {
  e.preventDefault()
  const file = e.dataTransfer?.files?.[0]
  resetAll()
  if (file) emit('pickFile', file)
}

onMounted(() => {
  window.addEventListener('dragover', onWinDragOver)
  window.addEventListener('drop', resetAll)
  window.addEventListener('dragend', resetAll)
})
onBeforeUnmount(() => {
  window.removeEventListener('dragover', onWinDragOver)
  window.removeEventListener('drop', resetAll)
  window.removeEventListener('dragend', resetAll)
})
</script>

<template>
  <div
    ref="zoneRef"
    class="ui-dropzone"
    :class="{ 'is-over': isOver }"
    @dragenter="onDragEnter"
    @dragover.prevent="pullToward($event.clientX, $event.clientY)"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <motion.span class="ui-drop-icon" :style="{ x: iconX, y: iconY }"><slot name="icon" /></motion.span>
    <slot />
  </div>
</template>
```

> **Gooey SVG filter caution**: If layering liquid droplet merging (`feGaussianBlur` + `feColorMatrix`), isolate the filter strictly on a background decoration `<svg>` — NEVER wrap text, crisp hairlines, or icons inside it.

---

## 11. Gesture 2-Phase Split & Physics Formulas

- **TRACK phase (pointer down)**: 1:1 raw `MotionValue` or direct `el.style.transform`. Zero springs, zero CSS transitions, zero state re-renders per `pointermove`, zero parent `--css-var` writes. Set `touch-action` on the opposite axis, call `setPointerCapture`, and ignore secondary fingers.
- **RELEASE phase (pointer up)**: Hand off exact `velocity` (`px/s`) to a spring (`bounce: 0.15–0.2` allowed ONLY here). Dismiss when travel `>= 45%` **OR** flick velocity `> 500 px/s` (`> 110 px/s` for compact toast swipes). Set `inert` on opacity-0 swipe actions.

```ts
export function projectMomentum(velocityPxPerSec: number, decel = 0.998): number {
  return ((velocityPxPerSec / 1000) * decel) / (1 - decel)
}
export function rubberband(overshoot: number, dimension: number, c = 0.55): number {
  return (overshoot * dimension * c) / (dimension + c * Math.abs(overshoot))
}
```

---

## 12. CSP-Safe Theme-Switch Transition Suppression

Pair with `.ui-no-transitions` from `templates/tokens.css` (zero inline `<style>` injection, safe under strict CSP):

```ts
export function withoutTransitions(applyTheme: () => void) {
  document.documentElement.classList.add('ui-no-transitions')
  applyTheme()
  void document.body.offsetHeight
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.remove('ui-no-transitions')),
  )
}
```
