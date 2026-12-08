# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

`mount-dam` is a small React (19) + TypeScript library for conditionally mounting/unmounting components based on the "last focused chain". Aimed at TV apps: when a screen's "dam condition" is false, only the components on the last focused path stay mounted (so scroll position and the focused element survive), and everything else returns `null` to save memory. See `README.md` for usage examples and a tree diagram.

## Commands

- Package manager is Yarn 4.6.0 (`packageManager` in `package.json`) with Plug'n'Play (`.pnp.cjs`, no `node_modules`).
- Install: `yarn install`
- Type-check: `yarn tsc --noEmit` (TypeScript ^5.9.3, strict mode; `tsconfig.json` includes `src/**/*`)
- There are no `scripts` in `package.json`, and no build, test, or lint setup exists (no test files, no ESLint/Prettier config). Do not claim such commands exist.

## Architecture

Source lives in `src/`, one folder per module, each with an `index.tsx`:

- `MountDamManager` - root component (one per screen). Takes `condition: boolean` and `children`. Holds the last reported focus path in a ref (`onNodeFocus` just overwrites it) and, in a `useEffect` on `condition`, sets state `nodesToKeepMounted`: the ref's path when the condition becomes false, `undefined` when true. Provides both through `MountDamContext`.
- `MountDamManager/subcomponents/MountDamContext` - the context, the `MountDamContextValue` type (`onNodeFocus(ids)`, `nodesToKeepMounted`), and `useMountDamContext`, which throws if used outside a provider.
- `MountDamNodeHOC` - HOC for intermediate components. Gets a `useId()` id, renders `null` unless `!nodesToKeepMounted || nodesToKeepMounted.includes(id)`, and provides a new context whose `onNodeFocus` appends its own id to the path then calls the parent's.
- `MountDamLeafHOC` - HOC for focusable leaves. Same mount check, but no context provider. It injects an `onFocus` prop that calls `onNodeFocus([id])` and then the consumer's original `onFocus`.

Flow: a focused leaf reports `[leafId]`; each ancestor node appends its id as the path goes up, so the Manager receives it leaf-first, e.g. `[leaf, carousel, screen]`. The README's examples show the order root-first, but the code appends. Nothing depends on order, because the check is `includes`.

## Conventions and gotchas

- Wrapped components must forward `onFocus` to a focusable element, because the Leaf HOC injects it. The Leaf HOC's generic is constrained to `T extends { onFocus?: unknown }`.
- The Node HOC mutates the `ids` array it receives (`ids.push(id)`) rather than copying it.
- Focus tracking is only recorded while the condition is true. The path is read from the ref at the moment the condition flips to false.
- Each HOC sets `displayName` to `MountDamNodeHOC(Name)` / `MountDamLeafHOC(Name)`; keep that when editing.
- There is no package entry point yet: no `src/index.ts`, `main`/`exports`, or build output. The README imports from `"mount-dam"`, but the three modules are currently only importable by their `src/...` paths. Confirm the intended packaging with the user before adding one.
- `.editorconfig`: LF line endings, final newline; 2-space indent for js/json/yml. Existing TSX uses double quotes, semicolons, and 2-space indent.
- `.gitignore` excludes `.pnp.*` and most of `.yarn/` (except `sdks`, `patches`, `plugins`, `releases`, `versions`). The VS Code workspace TypeScript SDK is `.yarn/sdks/typescript/lib`.
