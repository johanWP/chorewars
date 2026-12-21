This is ChoreWars (working name), an Expo/React Native app for families, including children. Read `CLAUDE.md` first: it holds the project rules, commands and the stop-and-ask list. Where this file and `CLAUDE.md` or `specs/PRD.md` disagree, they win.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

The real commands are in `CLAUDE.md` (Commands). Use npm, never bun, yarn or pnpm. Use `npx expo install <package>` to add a library, and only after the owner has approved it in the plan (PRD §8 rule 11).

Run typecheck and lint before declaring any task done.

## Navigation and routing

- Use **Expo Router** for all navigation. Routes live in `src/app/`; every file there is a screen and `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils, config) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Builds and updates

- Use development builds, never Expo Go (PRD §7).
- **Never add over-the-air updates**: no `expo-updates`, no `eas update` (DL-31). Fixes ship as store releases.
- iOS dev builds are built locally with Xcode on the owner's Mac (free Apple ID, Personal Team) because there is no paid Apple Developer account yet (DL-21). Android dev builds use EAS Build (`eas build --profile development`).
- Do not add push notifications, associated domains (universal links) or Sign in with Apple until the paid Apple account exists.
- Run EAS CLI as `npx eas-cli <command>`.
- Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand; configure native behavior in `app.config.ts` and config plugins.
- The app name "ChoreWars" is a placeholder. It lives only in `APP_NAME` in `app.config.ts`; read it through `src/config/app.ts`.
- Every user-facing string goes through i18n (English and neutral Latin American Spanish) once the i18n setup exists (PRD §8 rule 10).
- The top-level files in `specs/` are read-only (PRD §8 rule 12).
