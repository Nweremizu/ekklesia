<h1 align="center">Ekklesia</h1>

<p align="center">
    Church operations software built for African congregations.
    <br />
    Laravel 13 + Inertia.js v3 + React 19 + Tailwind CSS v4.
    <br />
    <br />
    <a href="#introduction"><strong>Introduction</strong></a> ·
    <a href="#features"><strong>Features</strong></a> ·
    <a href="#tech-stack"><strong>Tech Stack</strong></a> ·
    <a href="#quick-start"><strong>Quick Start</strong></a> ·
    <a href="#testing-and-quality"><strong>Testing</strong></a> ·
    <a href="#contributing"><strong>Contributing</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-13.x-FF2D20?logo=laravel&logoColor=white" alt="Laravel 13" />
  <img src="https://img.shields.io/badge/Inertia.js-v3-9553E9?logo=inertia&logoColor=white" alt="Inertia.js v3" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Pest-v4-F59E0B" alt="Pest v4" />
</p>

## Introduction

Ekklesia is a church management application focused on the day-to-day operations of a modern congregation. It combines authentication and church onboarding with membership records, group coordination, attendance tracking, team access control, analytics, and operational settings in one Laravel + Inertia codebase.

The current product surface includes public marketing pages, a protected dashboard, a full auth and onboarding flow, member and group management, attendance workflows, team invitations, and a multi-section settings area for church operations.

## Features

- Auth and onboarding: registration, login, invitation acceptance, email verification, password reset, password confirmation, and church setup.
- Dashboard analytics: membership totals, attendance trends, recent joiners, upcoming birthdays, and at-risk member visibility.
- Members: searchable member records, profile pages, notes, bulk actions, and exports.
- Groups: create groups, assign leaders, manage members, enforce capacity, and review sub-groups.
- Attendance: create services, capture attendance, review service rosters, and monitor trends.
- Team access: invite staff, assign roles, resend invitations, and deactivate access when needed.
- Settings: organization, localization, services, membership, groups, roles, compliance, appearance, and optional communications templates.

## Tech Stack

- [Laravel](https://laravel.com/) 13 for the backend application framework.
- [PHP](https://www.php.net/) 8.4 for the runtime.
- [Inertia.js](https://inertiajs.com/) v3 for server-driven SPA navigation.
- [React](https://react.dev/) 19 + [TypeScript](https://www.typescriptlang.org/) for the frontend.
- [Tailwind CSS](https://tailwindcss.com/) v4 for styling.
- [Laravel Wayfinder](https://github.com/laravel/wayfinder) for typed route/controller functions in TypeScript.
- [Vite](https://vitejs.dev/) 8 for bundling.
- [Pest](https://pestphp.com/) 4 + [PHPUnit](https://phpunit.de/) 12 for automated tests.
- [Playwright](https://playwright.dev/) + `pest-plugin-browser` for browser coverage.
- SQLite by default for local development.

## Quick Start

### Prerequisites

- PHP 8.4+
- Composer
- Node.js + npm

### Production / Runtime Notes

See `docs/deployment-requirements.md` for required runtime services and recommended deploy steps (migrations, queue workers, session store, object storage, and monitoring).

### One-command setup

```bash
composer setup
```

That script installs PHP dependencies, creates `.env` if needed, generates the app key, runs migrations, installs frontend packages, and builds frontend assets.

### Run the app locally

```bash
composer dev
```

This starts:

- the Laravel development server
- the queue worker
- the Vite dev server

Open the app and start from `/`, `/register`, or `/login`.

## Local Development

### Current local defaults

The repository is currently configured to use:

- SQLite for the database
- database-backed sessions
- database-backed cache
- database-backed queues
- the `log` mail driver locally
- `FEATURE_COMMUNICATIONS_SETTINGS=false` by default

### Useful commands

```bash
composer dev
composer test
composer ci:check
npm run build
npm run lint
npm run types:check
```

### Browser test setup

Install Playwright browsers once on a machine before running browser coverage:

```bash
npx playwright install
```

## Authentication Flow

The auth surface is a first-class part of the application and currently covers:

- self-signup
- invitation-based signup via `/invite/{token}`
- email verification
- forgot-password and password reset
- password confirmation
- post-registration onboarding
- church creation before dashboard access

The protected app area is gated behind authenticated, verified users who belong to a church workspace.

## Testing and Quality

The test suite is built around Pest and includes feature, unit, and browser coverage.

### Current coverage areas

- Auth feature tests for login, logout, registration, invitations, verification, and password recovery
- Onboarding feature tests for post-registration and church setup
- Unit tests for auth-related domain state
- Browser tests for key auth journeys and page-level smoke coverage

### Run tests

```bash
php artisan test --compact
```

Run a narrower slice when iterating:

```bash
php artisan test --compact --filter=Auth
```

### Quality checks

```bash
composer lint
composer lint:check
npm run format:check
npm run types:check
composer ci:check
```

## Project Structure

```text
app/                    Laravel application code
database/               migrations, factories, seeders, sqlite database
resources/js/           Inertia pages, components, layouts, frontend types
routes/                 route definitions split by domain
tests/Feature/          HTTP and application behavior tests
tests/Unit/             focused domain/unit tests
tests/Browser/          end-to-end browser journeys
```

### Route surface

The route files are intentionally split by domain:

- `routes/web.php` for public pages
- `routes/auth.php` for authentication and onboarding
- `routes/app.php` for the dashboard shell
- `routes/members.php` for members, groups, and attendance
- `routes/team.php` for team invitations and role management
- `routes/settings.php` for church settings and danger-zone actions

## Settings Surface

The settings area is more than profile management. It currently includes:

- organization identity and branding
- localization preferences
- service and attendance defaults
- membership defaults and custom fields
- group rules and discovery settings
- team roles and invitation defaults
- compliance and data-handling settings
- appearance
- communications templates when the feature flag is enabled

## Deployment

Ekklesia is a standard Laravel application with a Vite-built frontend. A typical production build flow is:

```bash
composer install --no-dev --optimize-autoloader
npm install
npm run build
php artisan migrate --force
```

Laravel Cloud is a good fit if you want a managed Laravel-native deployment target.

## Contributing

Contributions should keep the existing architecture intact and favor the established Laravel + Inertia patterns already used in the codebase.

- Open an issue before large changes if the direction is unclear.
- Keep backend work aligned with Laravel conventions.
- Keep frontend work aligned with the existing Inertia/React patterns.
- Add or update Pest coverage for behavior changes.
- Run quality checks before opening a pull request.

## Notes

- `README_REDESIGN.md` documents a specific settings redesign effort and is separate from this project README.
- Communications settings are feature-flagged locally and may not appear unless enabled.
