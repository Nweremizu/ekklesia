# Production Readiness Audit — Ekklesia

Date: 2026-04-29
Author: Automated audit (repo inspection + test evidence)

## Executive Summary
- Verdict: **Not Ready for Production**
- Confidence: High (code inspection + automated test runs)
- Primary blockers: failing browser/E2E tests; missing runtime legal/consent UX; security headers & middleware incomplete.

## Key Findings (Top Priority)
1. Browser / E2E test failures (blocking)
   - Feature/Unit tests: 119 passed (842 assertions).
   - Browser/E2E tests: multiple failing suites:
     - `Tests\\Browser\\Attendance\\AttendanceManagementBrowserTest`
     - `Tests\\Browser\\Auth\\InvitationBrowserTest`
     - `Tests\\Browser\\Auth\\LoginBrowserTest`
     - `Tests\\Browser\\Auth\\PasswordResetBrowserTest`
     - `Tests\\Browser\\Auth\\RegistrationBrowserTest`
   - Impact: runtime regressions in core auth and attendance workflows — must be resolved before release.

2. Legal / Compliance UX gaps
   - Footer legal links are placeholders; public Privacy / Terms pages not present.
   - Compliance settings exist (`cookie_banner_text`, `privacy_policy_url`, `terms_url`) but no runtime cookie-consent banner was found in the frontend.
   - Impact: non-compliance for jurisdictions requiring visible privacy notices and consent.

3. Security middleware & headers
   - No evidence of a global security headers (CSP, HSTS) middleware in route stack.
   - `EnsureUserIsActiveMiddleware` exists but not evidently applied globally to protected routes.
   - Impact: increased risk from missing runtime protections and stale sessions.

4. Deployment/runtime defaults
   - `config/queue.php`, `config/cache.php`, and `config/session.php` default to `database` drivers — acceptable but document operational requirements (migrations, workers, session store, queue workers).

5. Tenancy & Data Isolation
   - Eloquent global scopes for `church` tenancy are present across models and migrations include church-scoped indexes; this is implemented consistently.

## Evidence & References
- Test outputs (Feature/Unit): `119 passed (842 assertions)` — run via `php artisan test tests/Feature tests/Unit --compact`.
- Browser test failures captured from the `php artisan test tests/Browser --compact` run; logs available in the audit transcript.
- Key files inspected (examples):
  - `app/Http/Middleware/EnsureUserIsActiveMiddleware.php`
  - `app/Http/Controllers/Settings/ComplianceSettingsController.php`
  - `app/Services/Team/BulkInvitationService.php`
  - `resources/js/components/landing/footer.tsx`
  - migrations in `database/migrations/` showing church-scoped indexes
- Full conversation + terminal transcript (raw):
  - `c:\\Users\\nwere\\AppData\\Roaming\\Code\\User\\workspaceStorage\\b1d920d59655e317249506a9e71f9017\\GitHub.copilot-chat\\transcripts\\1d2e729d-ac8e-44a0-b5ff-30fd3040550f.jsonl`

## Recommendations (short-term)
1. Fix blocking browser/E2E failures
   - Re-run failing E2E tests locally; capture first failure stack traces and screenshots.
   - Stabilize test environment (headless browser versions, DB seeding, feature flags) and make test fixes.
2. Add runtime cookie-consent banner and wire `privacy_policy_url` / `terms_url` pages
   - Implement a global cookie banner component and ensure `ComplianceSettings` drive the content.
3. Apply `EnsureUserIsActiveMiddleware` to protected route groups
   - Add middleware to `routes/web.php` route group(s) or to the HTTP kernel where appropriate.
4. Add security headers middleware
   - Add CSP, HSTS, X-Frame-Options, Referrer-Policy via a middleware (or use a vetted package) and include in kernel.
5. Document operational requirements
   - Add README section on required runtime services: DB migrations, queue workers, session store, redis (if used), persistent storage for uploads.

## Recommendations (medium-term)
- Add automated smoke checks in CI that run a minimal E2E smoke test (happy-path auth + key page load) before full E2E suite.
- Add public legal pages (Privacy / Terms) and link them in footer.
- Harden file uploads (virus scanning, content-type validation) and rate limit import endpoints.
- Review cookie/session lifetimes and CSRF cookie settings for production security.

## Readiness Checklist (minimum to pass)
- [ ] All browser/E2E tests pass in CI consistently.
- [ ] Cookie/consent banner implemented and visible on first visit.
- [ ] Privacy Policy and Terms pages present and accessible from footer.
- [ ] `EnsureUserIsActiveMiddleware` applied to protected routes.
- [ ] CSP & security headers applied and reviewed.
- [ ] Deploy checklist: migrate DB, start queue workers, configure object storage, monitoring & alerts.

## Suggested Next Steps
1. Prioritize E2E failures and assign owner(s) to fix the auth/attendance flows.
2. Implement cookie-consent banner and legal pages (small frontend + two simple blade views or Inertia pages).
3. Add middleware for security headers and active-user enforcement.
4. Re-run full test matrix in CI; fix flaky tests if present.

## Appendix: Quick Commands
Run Feature + Unit tests:

```bash
php artisan test tests/Feature tests/Unit --compact
```

Run Browser/E2E tests (local troubleshooting):

```bash
php artisan test tests/Browser --compact
```

View raw audit transcript (local path):

```
C:\\Users\\nwere\\AppData\\Roaming\\Code\\User\\workspaceStorage\\b1d920d59655e317249506a9e71f9017\\GitHub.copilot-chat\\transcripts\\1d2e729d-ac8e-44a0-b5ff-30fd3040550f.jsonl
```

---

If you want this exported as a PDF or DOCX, tell me which format and I will generate it and place it in `docs/` (or attach it here). If you'd like, I can also create a remediation backlog (GitHub issues) from the checklist and prioritized fixes.
