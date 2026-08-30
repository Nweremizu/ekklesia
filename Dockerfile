# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS node

# Build stage: needs PHP (wayfinder runs artisan during vite build) + node + composer
FROM php:8.4-cli-bookworm AS build
COPY --from=composer/composer:2-bin /composer /usr/bin/composer
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && apt-get update && apt-get install -y --no-install-recommends git unzip libpq-dev \
    && docker-php-ext-install pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN composer dump-autoload --optimize --no-dev \
    && npm run build \
    && rm -rf node_modules

# Runtime: nginx + php-fpm, Laravel-tuned
FROM serversideup/php:8.4-fpm-nginx-bookworm
USER root
RUN install-php-extensions pdo_pgsql
USER www-data
COPY --from=build --chown=www-data:www-data /app /var/www/html
