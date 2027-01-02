# Gelly UI component architecture

Reviewed at [`77ca354`](https://github.com/ziuus/Gelly-UI/tree/77ca3548a70079e2186ab9023c2a3197a12ffd0c). Gelly UI is a React component package and a separate documentation/example app. The library does not own the consuming application's business data, persistence or backend.

![Gelly UI component/package architecture and consumer event flow](architecture.svg)

| Component | Responsibility |
| --- | --- |
| [Core source and exports](../packages/gelly-core/src/index.ts) | TypeScript/React components with a client entry point: inputs and controls, overlays, navigation and display elements. Shared utilities compose Tailwind classes. |
| [Package definition](../packages/gelly-core/package.json) | Core distribution exposes ESM plus TypeScript declarations. React and React DOM 19.2.1 are peers, supplied by the consumer. The TypeScript build/prepack produces the distribution rather than a bundled React renderer. |
| [Documentation app](../apps/docs/package.json) | Separate private workspace app, using the core through the workspace reference. Its Tailwind configuration includes component source paths. A separate React consumer must include the installed core distribution in its Tailwind content scan; no bundled stylesheet is promised. |
| [Example consumer](../apps/docs/app/example/page.tsx) | Demonstrates component inputs, local state and callbacks. A component emits a user event; the consuming application decides whether to update its state and pass new props. |

Not all components have the same state model. For example, [switch](../packages/gelly-core/src/components/GellySwitch.tsx) and [tabs](../packages/gelly-core/src/components/GellyTabs.tsx) receive controlled state and change callbacks; [input](../packages/gelly-core/src/components/GellyInput.tsx) forwards ordinary input props; [dropdown](../packages/gelly-core/src/components/GellyDropdown.tsx) owns its open/closed presentation state. These are UI boundaries, not data storage or service integration.

The [modal](../packages/gelly-core/src/components/GellyModal.tsx) receives its open state and close callback from its owner. Its own focus behavior uses the document-scoped open-dialog ordering and tabbable helper; ordinary keyboard navigation and dismissal were verified in the prior isolated component fixture. It does not claim to make arbitrary background content inert or establish complete browser accessibility.

## Evidence and current holds

[Package integration](https://github.com/ziuus/Gelly-UI/pull/1) previously verified a clean local ESM archive, independent React consumer and declarations. The [modal regression](https://github.com/ziuus/Gelly-UI/pull/3) verified the exported component in isolated fixtures. These are historical source/package tests, not a fresh build of this reviewed head.

The next exact-head frozen offline dependency check was blocked by missing verified dependency metadata. No new package install or runtime test has been performed here. The separate [documentation dependency update](https://github.com/ziuus/Gelly-UI/pull/2) is unmerged. Current-head clean build/install, actual browser interaction, accessibility, visual rendering, docs deployment and formal release acceptance remain unverified.
