# Build from repository root: docker compose uses context: . and dockerfile: api/Dockerfile
# The API is bundled into one file so the runtime has no node_modules and a small heap.
FROM oven/bun:1-alpine AS build

WORKDIR /app

COPY package.json bun.lock ./
COPY packages/quiz-catalog ./packages/quiz-catalog
COPY api ./api
COPY ui/package.json ./ui/package.json

RUN bun install --frozen-lockfile --production
RUN bun build api/src/index.ts --target bun --outfile api/dist/index.js

FROM oven/bun:1-alpine

WORKDIR /app/api

COPY --from=build /app/api/dist ./dist
COPY --from=build /app/api/drizzle ./drizzle
COPY --from=build /app/api/scripts ./scripts

EXPOSE 3333

ENV NODE_ENV=production

CMD ["bun", "--smol", "dist/index.js"]
