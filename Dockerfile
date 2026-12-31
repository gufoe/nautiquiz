# UI static build (build-only image: no UI container in production).
# /root/pro/bin/nautiquiz copies /app/ui/dist/spa to /srv/nautiquiz, served by the host Caddy.
# Context must be the repo root so workspace:* resolves to packages/quiz-catalog.
FROM oven/bun:1-alpine AS builder

WORKDIR /app

COPY package.json bun.lock ./
COPY packages/quiz-catalog ./packages/quiz-catalog
COPY api/package.json ./api/package.json
COPY ui/package.json ./ui/package.json

RUN bun install --frozen-lockfile

COPY ui ./ui

RUN bun run --cwd ui build
