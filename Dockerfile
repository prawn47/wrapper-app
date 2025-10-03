# syntax=docker/dockerfile:1

FROM node:18-alpine AS base
RUN corepack enable
env PNPM_HOME=/root/.local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH
WORKDIR /app

FROM base AS deps
COPY package.json ./
RUN pnpm install --no-frozen-lockfile

FROM base AS builder
COPY package.json ./
COPY tsconfig.json ./
COPY next.config.mjs ./
COPY tailwind.config.ts ./
COPY postcss.config.js ./
COPY prisma ./prisma
COPY public ./public
COPY app ./app
COPY components ./components
COPY content ./content
COPY lib ./lib
COPY types ./types
COPY tests ./tests
COPY vitest.config.ts ./
COPY vitest.setup.ts ./
COPY playwright.config.ts ./
COPY .eslintrc.js ./
COPY .prettierrc ./
COPY .prettierignore ./
COPY package.json ./
COPY .husky ./.husky
COPY --from=deps /app/node_modules ./node_modules
RUN pnpm prisma generate
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
CMD ["pnpm", "start"]
