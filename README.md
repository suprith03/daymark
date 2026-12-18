# Daymark

Daymark brings Projects, Clients, Finance, Hiring and Sales into one workspace for a small studio. Start with the work due today, then open a client brief before a call.

## Try the demo

1. On **Home**, switch between **Waiting on us** and **Waiting on client**. Use **Filter** to narrow the list by workspace or client. The double check opens completed items.
2. Open **Prepare for call**. Northstar’s brief starts with Maya Chen’s latest message and the 10 AM agenda. It brings together the five teams’ next steps and account context. Add call notes, create a follow-up, copy the brief or print it.
3. Select **Admin view → Editor view**. Navigation, search, meetings, notifications, briefs, work items and creation choices now cover Projects and Clients only. On small screens the view switcher is in the navigation drawer.
4. Open an item to edit, reassign or complete it. The three-dot menu provides shortcuts. Undo is available immediately after a change. Pins, notes, work items, read status and the active view survive a reload.
5. Visit **Design system** to inspect colours, type, spacing and eight working component examples.

The demo uses fictional data. The clock stays at 9:50 AM on the date of first use, keeping the call ten minutes away. **Settings → Reset sample data** starts a new sample day and discards local edits in both views.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
git clone https://github.com/suprith03/daymark.git
cd daymark
npm ci
npm run dev
```

Open the local address printed by Vite. No environment variables, external services or credentials are required.

| Action                               | Shortcut                   |
| ------------------------------------ | -------------------------- |
| Search clients, items and workspaces | Command + K, Ctrl + K or / |
| Select a search result               | Up or Down, then Enter     |
| Create an item                       | N                          |
| Close a dialog                       | Escape                     |

## Verify the build

```sh
npm run build
npx playwright install chromium
npm test
```

The build runs TypeScript checks and generates the static site in `dist`. The Playwright suite starts its own production preview on port 4173. Set `CHROMIUM_PATH` to use a locally installed Chromium executable instead. To inspect the production build manually, run `npm run preview` after tests finish.

## Vercel settings

Import the repository as a Vite project when ready.

| Setting          | Value           |
| ---------------- | --------------- |
| Branch           | `main`          |
| Root directory   | Repository root |
| Install command  | `npm ci`        |
| Build command    | `npm run build` |
| Output directory | `dist`          |

Hash routes such as `/#/clients/northstar` and `/#/design-system` support direct links, refreshes and browser history without server rewrites.

## Implementation

- React and TypeScript render the workspace. Icons come from Lucide and the Inter font is bundled locally. The coastal scene, avatars and client marks are SVG artwork.
- `src/model.ts` defines work items, ownership rules and the two views. `src/data.ts` supplies the five sample accounts, meetings, messages and work items.
- `src/main.tsx` provides navigation and local state. `src/pages.tsx`, `src/worklist.tsx` and `src/overlays.tsx` share the same underlying items, so a change in one area is reflected in the others.
- `src/system.css` and `src/ui.tsx` supply the tokens and controls used by the app and the interactive catalogue in `src/DesignSystem.tsx`.
- `tests/daymark.spec.ts` exercises the main flows in Chromium, including phone layouts.

This is a single-browser prototype. The two views simulate roles. All example data ships with the app and changes live in local storage. A shared production workspace would need authenticated accounts, server-side permissions and a shared data store. Meetings, messages and account snapshots are sample records, with no email, calendar, billing or recruiting integrations.
