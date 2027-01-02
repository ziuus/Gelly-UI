# Animated Gelly UI Kit

See the [component architecture diagram](docs/architecture.md) for package and consumer boundaries, prior verification, and remaining release gates.

## Getting Started
To get started with the project, use the following commands:

```bash

pnpm install --frozen-lockfile

# Build the core Gelly UI package
pnpm --filter @gelly-ui/core run build

# Start the documentation site in development mode
pnpm --filter gelly-ui-docs dev
```

### Using the package in another React app

The core package currently targets React and React DOM 19.2.1 and ESM-capable consumers. No npm publication is implied. From a checkout with dependencies installed, build and create a local archive:

```bash
cd packages/gelly-core
npm pack
```

In a separate React 19.2.1 project, install the resulting `gelly-ui-core-0.1.0.tgz` using its local path. Import components from `@gelly-ui/core`:

```tsx
import { GellyButton } from '@gelly-ui/core';

export default function Example() {
  return <GellyButton type="button">Try Gelly</GellyButton>;
}
```

Gelly uses Tailwind CSS 3 utilities rather than a bundled stylesheet. Include `./node_modules/@gelly-ui/core/dist/**/*.js` in your Tailwind `content` configuration, alongside your app's paths. Use a client component for interactive usage in Next.js. The package smoke test (`pnpm test:package` from the workspace root) assembles a real local archive and uses a temporary independent npm consumer to check native imports, React server rendering, and TypeScript declarations. It installs the small consumer dependencies from npm if they are not cached; it does not publish the package or deploy the docs.

Explore creative UI components with glassmorphism and smooth animations:

- **Gelly Modal:** Fade and scale in/out for smooth appearance.
- **Gelly Toast Notification:** Slide in/out with auto-dismiss.
- **Gelly Button:** Ripple on hover, scale on press.
- **Gelly Card Carousel:** Swipe or slide between cards.
- **Gelly Tabs:** Animated underline, fading content transitions.
- **Gelly Tooltip:** Fade or slide in with arrow pointer.
- **Gelly Dropdown Menu:** Expand/collapse with blurred background.
- **Gelly Navbar:** Sticky with animated link highlights.
- **Gelly Sidebar:** Slide in/out with overlay blur.
- **Gelly Loader/Spinner:** Blurred, glowing animation.
- **Gelly Switch/Toggle:** Animated thumb and color transitions.
- **Gelly Checkbox/Radio:** Animated checkmark and gelly highlight.
- **Gelly Input Field:** Focus glow and floating label.
- **Gelly Search Bar:** Expands on focus, animated search icon.
- **Gelly Accordion:** Smooth expand/collapse with blur effect.
- **Gelly Progress Bar:** Animated fill and gelly shine.
- **Gelly Avatar:** Hover effect and status badge.
- **Gelly Timeline:** Animated steps with blur highlights.
- **Gelly Calendar/Date Picker:** Pop-in with animated selection.
- **Gelly Notification Bell:** Shake or ring animation.
- **Gelly Badge/Pill:** Pulse effect and animated count.
- **Gelly Pricing Table:** Hover lift and highlight.
- **Gelly Hero Banner:** Animated text and floating gelly shapes.
- **Gelly Footer:** Blurred background with animated links.
- **Gelly Chat Bubble:** Fade-in and typing animation.
- **Gelly File Uploader:** Drag-and-drop with animated progress.
- **Gelly Stepper:** Animated steps and progress blur.
- **Gelly Card Stack:** Hover/focus lift and animated stacking.
- **Gelly Popover:** Fade or slide in with arrow.
- **Gelly Notification Center:** Slide-in panel with animated items.



