# ChoreWars Backlog (parking lot)

Ideas and deferred decisions. Nothing here is in the MVP. Moving an item into the PRD requires an explicit owner decision and a changelog entry.

| Item | Why deferred | Source |
|---|---|---|
| Activity streaks | Needs streak rules for weekly cycles; may add pressure on kids | Stats decision |
| Multiple households per parent | Complexity (switcher, RLS, subscriptions); co-parenting across homes unsupported in MVP | Household decision |
| EU/UK launch | GDPR-K and UK Children's Code work | Countries decision |
| Configurable week start (Sunday/Monday) | Fixed Monday for MVP | Week-start decision |
| Parents logging on behalf of kids | Accountability and audit complexity | Logging decision |
| Native or interstitial ads | Compliance and experience risk | Ad-format decision |
| Banner ads in parent sessions | Dropped from the MVP: little revenue for high compliance cost. Adding ads after launch may count as a "significant change" under state app-store laws (PRIV-015, V-10) | DL-02 (2026-12-09) |
| Brazil launch | Needs Portuguese (app, store listing, privacy policy, terms) and Brazil ECA Digital compliance | DL-01 (2026-12-09) |
| Reminder for households over the member limit after a downgrade (banner or other in-app reminder) | Post-launch; MVP keeps all members without nagging (R-17) | DL-04 (2026-12-09) |
| Shared-device kid profiles (profile switching) | Only if the family test shows most kids lack their own device | DL-05 (2026-12-09) |
| Deferred deep linking for QR join (claim after install without rescanning) | Needs a third-party SDK on kid devices; kids rescan or type instead | DL-07 (2026-12-09) |
| Multiple assignees per chore ("either kid does the dishes") | Single optional assignee for MVP; needs a join table and more reminder rules | DL-13 (2026-12-09) |
| Automatic rotation of chore assignees (e.g. weekly) | Parents reassign manually in MVP | DL-13 (2026-12-09) |
| Rioplatense (es-AR) Spanish variant | Neutral Latin American Spanish at launch | Spanish decision |
| Kid can leave a household | Parent-only removal in MVP | Kid-leaving decision |
| Photo avatars | Child-data and moderation risk | Avatar decision |
| Elapsed-time offline timestamps | Revisit if the server-receipt rule frustrates users (risk R-13) | Offline decision |
| Per-chore parent approval | Self-report plus revoke chosen for MVP | Credit decision |
| Third-party product analytics (adult-only) | First-party aggregate counters for MVP | Analytics decision |
| Self-hosted over-the-air update server | No OTA in the MVP; EAS Update would send install IDs and IPs from kid devices to Expo | DL-31 (2026-12-10) |
| Third-party crash reporting in parent sessions (e.g. Sentry, anonymous install ID only) | First-party error reporting for the MVP; PRIV-003 allowance removed | DL-46 (2026-12-10) |
