# Security Summary

**Reviewed Files**: 22
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unprotected Admin Panel | `src/components/views/AdminView.tsx`, `server.ts` | 185 | Any visitor could open the Panel Administrativo and access administrative functions without authentication or server-side authorization. | High | Fixed | Added server-side credential hashing (`scrypt`), constant-time verification, per-IP rate limiting, first-run admin setup claim (`POST /api/admin/claim`), HMAC-SHA256 Bearer session tokens held only in React memory, and protected `PUT /api/admin/config` with `requireAdmin`. |
| Unvalidated Backup Import & Overwrite | `src/utils/storage.ts`, `src/App.tsx` | 109 | Importing a JSON backup replaced all local family data immediately without schema validation, image URI checks, or an overwrite confirmation warning. | Medium | Fixed | Added `parseAndValidateBackup` to validate structure, field bounds, and strictly restrict `photoDataUrl` to base64 raster image data URIs (`jpeg`/`png`/`webp`), plus a `ConfirmDialog` summarizing counts before overwriting existing data. |
| Inaccurate Privacy & External Connection Disclosure | `src/components/common/ConsentBanner.tsx`, `src/components/views/AssistantView.tsx` | 40 | Privacy copy implied no data ever left the browser even though online Assistant AI queries send chat text to `/api/assistant` and WhatsApp opens `wa.me`. | Low | Fixed | Updated disclosures to describe exact storage vs external transmission behavior, added `/api/health` availability checks, and added a user-controlled `"Solo modo local"` toggle so consultations can remain offline inside the browser. |
| Build-Time Dependency Advisory (`vite-plugin-pwa`) | `package.json` (`bun.lock`) | 25 | `bun audit` flagged 4 moderate build-time advisories inside `vite-plugin-pwa > workbox-build > glob/minimatch` (`vite-plugin-pwa` is already on the latest `^2.0.0` release). | Low | Needs Follow-Up | Verified that Workbox globs are static literals in `vite.config.ts` (never exposed to untrusted user input or runtime execution). Monitor future `vite-plugin-pwa` releases when upstream `workbox-build` updates `glob`/`minimatch`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Admin Secrets | `server.ts`, `.env.example` | `GEMINI_API_KEY` and optional `ADMIN_PASSCODE` live exclusively in server-side `process.env` and are never bundled into `VITE_*` client code or exposed to the browser. |
| Session Token Handling | `src/App.tsx`, `server.ts` | Admin Bearer tokens are signed server-side with HMAC-SHA256, checked on every protected write, revocable via `POST /api/admin/logout`, and kept strictly in React memory (never `localStorage` or `sessionStorage`). |
| Filesystem Confinement | `server.ts` | Optional server-side persistence in `.data/` resolves paths via `path.resolve` and verifies confinement within `DATA_DIR + path.sep` before any read or write. |
| Safe Rendering & Image Data URIs | `src/utils/storage.ts`, `src/components/family/FamilyTreeBuilder.tsx` | React text bindings escape all user-entered names, stories, letters, and chat replies; imported `photoDataUrl` fields are validated against `^data:image/(jpeg\|jpg\|png\|webp);base64,` to block executable SVG or `javascript:` schemes. |
| Personal Family Data Isolation | `src/utils/storage.ts`, `server.ts` | Family tree records, compressed photos, shields, stories, legacy letters, and progress remain exclusively in the user's browser `localStorage` and are never transmitted to or stored on the server. |

---

## PoC Verification

### Unauthenticated Access to Administrative Configuration

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Authentication & Authorization Check |
| Impact | High |
| Affected File | `server.ts:294`, `src/components/views/AdminView.tsx:206` |
| Test Scenario | Sending an unauthenticated `PUT /api/admin/config` request with custom announcements or navigating to the Admin view as an anonymous visitor. |

#### How It Was Fixed
Added `requireAdmin` middleware in `server.ts` verifying HMAC-SHA256 Bearer tokens issued only after server-side `scrypt` / constant-time passcode verification (`POST /api/admin/login` or one-time `POST /api/admin/claim`). On the frontend, `AdminView` gates all controls behind server-verified `authenticated` status and keeps the Bearer token solely in React memory.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Anonymous visitor navigates to `Panel Admin` or sends `PUT /api/admin/config` without an `Authorization: Bearer` header. | Request enters `AdminView` / `requireAdmin` (`server.ts:154`). |
| 2 | `extractBearerToken(req)` returns `null`; in the UI, `/api/admin/status` returns `authenticated: false`. | Server rejects `PUT` with `401 Unauthorized`; UI renders login / first-run claim gate instead of admin controls. |
| 3 | Protected institutional settings and announcements remain untouched. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Visitors cannot view or modify administrative settings or other users' data without authenticating against the server.

---

### Malformed JSON Backup & Unsafe Image Data URI Import

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Backup Import & Silent Data Overwrite |
| Impact | Medium |
| Affected File | `src/utils/storage.ts:288`, `src/App.tsx:148` |
| Test Scenario | Uploading a tampered JSON backup containing `"photoDataUrl": "javascript:alert(1)"` or `"data:image/svg+xml;base64,..."`, or a valid backup that would silently wipe existing local records. |

#### How It Was Fixed
`handleImportData` in `src/App.tsx` now passes all uploaded JSON text through `parseAndValidateBackup` in `src/utils/storage.ts`, which checks file size, root application identifier, array/object shapes, and restricts every `photoDataUrl` through `isSafeImageDataUrl`. Valid backups trigger a `ConfirmDialog` summarizing record counts and requiring explicit user confirmation before replacing existing local state.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | User selects a JSON backup file in `HomeView.tsx`. | File text passes to `handleImportData` (`src/App.tsx:148`). |
| 2 | `parseAndValidateBackup` checks structure and runs `isSafeImageDataUrl` (`src/utils/storage.ts:74`) on member and history photos. | Unsafe URIs (`javascript:`, `svg+xml`) are stripped to `undefined`; invalid JSON returns an error notice. |
| 3 | Validated payload opens `<ConfirmDialog>` (`src/App.tsx:480`) before updating `state`. | Existing local data cannot be silently overwritten. |

#### Conclusion
**Fix Verified** - Imported backups are strictly sanitized and require explicit confirmation before replacing local family records.
