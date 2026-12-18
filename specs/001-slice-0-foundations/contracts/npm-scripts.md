# Contract: commands (package.json scripts)

These are the commands CLAUDE.md lists and CI calls.

| Script | Does |
|---|---|
| `npm install` | Install dependencies |
| `npm start` | Start the development server for dev builds |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (with Prettier rules) over the repo |
| `npm run format` | Prettier write |
| `npm test` | Jest; `npm test -- <path or -t name>` runs one test |
| `npm run db:start` / `db:stop` | Start/stop local Supabase (Docker) |
| `npm run db:reset` | Recreate the local database from migrations |
| `npm run db:test` | pgTAP tests (`supabase test db`) |
| `npm run fn:test` | Edge Function tests (`deno test`) |
| `npm run e2e` | Maestro flow against a running simulator/emulator |
| `npm run ios` | Build and run the dev build in the iOS Simulator |
| `npm run ios:device` | Build and install the dev build on the connected iPhone (also the 7-day reinstall) |
| `npm run android:build` | EAS development build for Android (APK) |
