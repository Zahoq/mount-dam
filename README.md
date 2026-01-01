# mount-dam

A React library for conditionally mounting/unmounting components based on last focused chain state. Library main purpose is to reduce memory consumption by reducing number of mounted elements. Mainly to be used in TV applications, where developers may want to unmount screens in the navigation stack, but not entirely, to maintain last focused elements path when user navigates back. When a "dam condition" is not met, only the focused components path remains mounted.

## Key Concepts

- **MountDamManager**: The root component that manages the dam condition and controls which components stay mounted. Component has to be present for example at the root of the screen. Each screen should have it's own manager.
- **MountDamNodeHOC**: Higher-order component for wrapping intermediate components in the hierarchy (nodes)
- **MountDamLeafHOC**: Higher-order component for wrapping leaf components that can receive focus. It's a trimmed version of MountDamNodeHOC where there's no context provider created for the leaf.

## Visual Representation

This example shows two screens, each wrapped in its own `MountDamManager`. Only one `MountDamManager` is active at a time.

### Let's say user navigated to the sub screen, from screen 1 to screen 2. Usually Screen 1 remains mounted, so the scroll position is maintained and last focused element holds its reference, to be focused when user navigates back. Screen 1 Inactive, Screen 2 Active

```
App
├─ MountDamManager Screen1 (condition: false) ✗ INACTIVE
│  └─ Screen1 (MountDamNodeHOC) ✓
│     ├─ Carousel1 (MountDamNodeHOC) ✓
│     │  ├─ Card1-1 (MountDamLeafHOC) ✓ ← focused
│     │  └─ Card1-2 (MountDamLeafHOC) ✗
│     └─ Carousel2 (MountDamNodeHOC) ✗
│        ├─ Card2-1 (MountDamLeafHOC) ✗
│        └─ Card2-2 (MountDamLeafHOC) ✗
└─ MountDamManager Screen2 (condition: true) ✓ ACTIVE
   └─ Screen2 (MountDamNodeHOC) ✓
      ├─ Carousel1 (MountDamNodeHOC) ✓
      │  ├─ Card1-1 (MountDamLeafHOC) ✓
      │  └─ Card1-2 (MountDamLeafHOC) ✓
      └─ Carousel2 (MountDamNodeHOC) ✓
         ├─ Card2-1 (MountDamLeafHOC) ✓
         └─ Card2-2 (MountDamLeafHOC) ✓
```

**Legend:** ✓ = Mounted, ✗ = Unmounted, ← = Focused, ACTIVE = MountDamManager condition is `true`, INACTIVE = MountDamManager condition is `false`

**What happens:**

- When a `MountDamManager` is **ACTIVE** (condition = `true`): All components within it are mounted and visible
- When a `MountDamManager` is **INACTIVE** (condition = `false`): Only the last focused path remains mounted; all other components are unmounted
- Only one `MountDamManager` should be active at a time, allowing you to switch between screens while preserving the focused state of the inactive screen

## Usage

### Basic Setup

Wrap each screen with its own `MountDamManager` and provide a condition. Only one should be active at a time:

```tsx
import { MountDamManager } from "mount-dam";

function App() {
  const [activeScreen, setActiveScreen] = useState<"screen1" | "screen2">(
    "screen1"
  );

  return (
    <>
      <MountDamManager condition={activeScreen === "screen1"}>
        <Screen1 />
      </MountDamManager>
      <MountDamManager condition={activeScreen === "screen2"}>
        <Screen2 />
      </MountDamManager>
    </>
  );
}
```

### Wrapping Node Components

Wrap intermediate components in your hierarchy with `MountDamNodeHOC`:

```tsx
import { MountDamNodeHOC } from "mount-dam";

const Screen = () => {
  return (
    <div>
      <Carousel1 />
      <Carousel2 />
    </div>
  );
};

const Carousel1 = () => {
  return (
    <div>
      <Card1_1 />
      <Card1_2 />
    </div>
  );
};

// Wrap with MountDamNodeHOC
export default MountDamNodeHOC(Screen);
export const Carousel1Wrapped = MountDamNodeHOC(Carousel1);
export const Carousel2Wrapped = MountDamNodeHOC(Carousel2);
```

### Wrapping Leaf Components

Wrap components that can receive focus with `MountDamLeafHOC`:

```tsx
import { MountDamLeafHOC } from "mount-dam";

const Card1_1 = ({ onFocus }: { onFocus?: () => void }) => {
  return <div onFocus={onFocus}>Card Content</div>;
};

// Wrap with MountDamLeafHOC
export const Card1_1Wrapped = MountDamLeafHOC(Card1_1);
export const Card1_2Wrapped = MountDamLeafHOC(Card1_2);
export const Card2_1Wrapped = MountDamLeafHOC(Card2_1);
export const Card2_2Wrapped = MountDamLeafHOC(Card2_2);
```

### Complete Example

```tsx
import { useState } from "react";
import { MountDamManager, MountDamNodeHOC, MountDamLeafHOC } from "mount-dam";

// Leaf components
const Card = ({ onFocus }: { onFocus?: () => void }) => (
  <div onFocus={onFocus} tabIndex={0}>
    Card Content
  </div>
);

const CardWrapped = MountDamLeafHOC(Card);

// Node components
const Carousel = ({ children }: { children: React.ReactNode }) => (
  <div>{children}</div>
);

const CarouselWrapped = MountDamNodeHOC(Carousel);

const Screen = () => (
  <div>
    <CarouselWrapped>
      <CardWrapped />
      <CardWrapped />
    </CarouselWrapped>
    <CarouselWrapped>
      <CardWrapped />
      <CardWrapped />
    </CarouselWrapped>
  </div>
);

const ScreenWrapped = MountDamNodeHOC(Screen);

function App() {
  const [condition, setCondition] = useState(true);

  return (
    <MountDamManager condition={condition}>
      <ScreenWrapped />
      <button onClick={() => setCondition(!condition)}>
        Toggle Dam: {condition ? "Open" : "Closed"}
      </button>
    </MountDamManager>
  );
}
```

## How It Works

### Focus Propagation Mechanism

1. **Leaf Focus**: When a component wrapped in `MountDamLeafHOC` receives focus, it calls `onNodeFocus` with its own ID.

2. **Node Propagation**: Components wrapped in `MountDamNodeHOC` intercept focus events from their children, add their own ID to the path, and propagate it up the hierarchy.

3. **Path Building**: The focus path is built bottom-up. For example, if `Card1-1` is focused:

   - `Card1-1` calls `onNodeFocus(['card1-1-id'])`
   - `Carousel1` intercepts and calls `onNodeFocus(['carousel1-id', 'card1-1-id'])`
   - `Screen` intercepts and calls `onNodeFocus(['screen-id', 'carousel1-id', 'card1-1-id'])`

4. **Path Storage**: `MountDamManager` stores the last focused path in a ref.

### When Condition Changes from `true` to `false` (Dam Closes)

1. The `MountDamManager` detects the condition change.
2. It sets `nodesToKeepMounted` to the last focused path stored in the ref.
3. All `MountDamNodeHOC` and `MountDamLeafHOC` components check if their ID is in `nodesToKeepMounted`.
4. Components not in the focused path return `null` and are unmounted.
5. Only the focused path remains mounted.

### When Condition Changes from `false` to `true` (Dam Opens)

1. The `MountDamManager` detects the condition change.
2. It sets `nodesToKeepMounted` to `undefined`.
3. All components check the condition: `!nodesToKeepMounted || nodesToKeepMounted.includes(id)`.
4. Since `nodesToKeepMounted` is `undefined`, all components return `true` and remount.
5. All components become visible again.

### Benefits

- **Performance**: Unmounts unused components when the dam is closed, reducing memory usage and preventing unnecessary renders
- **State Preservation**: The focused path remains mounted, preserving user context
- **Automatic Management**: No manual tracking needed - the library handles focus propagation automatically
