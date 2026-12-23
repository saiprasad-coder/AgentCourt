# AgentCourt verification

Source reviewed: saiprasad-coder/AgentCourt, commit 0d893c94f160df4da80170856b79083aed9d590c.

## Verified results

| Check | Result |
| --- | --- |
| Backend TypeScript production build | Passed |
| Prisma client generation and new SQLite database creation | Passed |
| Automated API integration suite | 13 passed, 0 failed |
| Next.js production build and TypeScript check | Passed |
| HTTP smoke check (10 frontend routes) | Passed |
| Same-origin API proxy signup and authenticated profile | Passed |
| Headless Chromium browser smoke test against production build | Passed |

The API tests cover denied anonymous access, public role assignment, login, agent creation, access isolation, log analysis, authenticated evidence download, no-payment disputes, arbiter resolution, repeated-resolution rejection, notifications and deletion. The browser test covers signup, dashboard navigation, agent registration, file upload and analysis, analytics, logout and dashboard guard. The example log resulted in drift score 45 and trust score 85, as expected by the deterministic rule. This is a functional result, not an accuracy benchmark.

Tests used disposable databases and generated secrets. No real users or payments were involved.

## Changes

- Corrected deployment URLs and database initialization.
- Enforced server-side account roles, authentication and owner checks.
- Implemented private local evidence files and authenticated download.
- Validated model outputs and made optional external analysis opt-in. Removed unmeasured confidence claims.
- Replaced fabricated blockchain transaction hashes and simulated payments with local review and a trust history.
- Added current metrics, notifications, a working dispute picker, details and session guard.
- Preserved the existing visual layout, dark panels, typography style and navigation. Changed wording and controls to reflect actual capabilities.

## Limitations

The optional model-provider path was not called with real credentials. The supplied smart contracts are retained as reference source and are not wired into the runtime. The rules are heuristics, not a trained ML model or a validated compliance detector. No actual blockchain identity, public IPFS pinning or funds handling occurs. Email password recovery requires a provider integration. Historical network analytics currently show the real current snapshot. Docker Compose was prepared but not run; no public hosting deployment was performed. A production security and privacy review, browser compatibility coverage, rate-limit tuning and backup strategy remain necessary. No lint-clean or vulnerability-free claim is made. This report records the initial repair before the later Windows startup and form-validation patch. See REPAIR-REPORT.md for the later checks.
