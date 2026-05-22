# Deployment & Runtime Requirements

This document lists the minimal runtime services and operational steps required to run Ekklesia in production.

- Database migrations: run `php artisan migrate --force` during deploy. Ensure `sessions` and `jobs` tables exist when using `database` drivers.
- Queue workers: run a queue worker (recommended `php artisan queue:work --sleep=3 --tries=3`) and ensure failed job handling is configured.
- Session store: when `SESSION_DRIVER=database` ensure `sessions` table is migrated and a workers/process to sweep old sessions is available; consider Redis for performance.
- Cache store: configure a fast cache (Redis or Memcached) for production; update `config/cache.php` accordingly.
- Object storage: configure persistent storage for user uploads (S3-compatible or cloud provider). Set `FILESYSTEM_DISK` appropriately.
- Background jobs: ensure cron or supervisor starts `php artisan schedule:run` every minute and queue workers are supervised.
- Monitoring & Alerts: configure application monitoring (Sentry, Bugsnag) and host/uptime monitoring; ensure logs are shipped.
- Security: ensure HTTPS termination, HSTS, CSP review, and that `APP_KEY` and secrets are managed in CI/CD or secret store.

Quick deploy checklist:

```bash
# on deploy host
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
# start workers and scheduler
php artisan queue:restart
# ensure supervisor or systemd has queue worker
```

