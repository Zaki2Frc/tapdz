FROM node:22-bookworm-slim
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.18.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches
RUN CI=1 pnpm install --frozen-lockfile
COPY . .
ARG TAPDZ_EDITION=complete
RUN TAPDZ_EDITION=${TAPDZ_EDITION} VITE_TAPDZ_EDITION=${TAPDZ_EDITION} pnpm build
ENV NODE_ENV=production
ENV TAPDZ_EDITION=${TAPDZ_EDITION}
ENV PORT=3000
EXPOSE 3000
CMD ["node", "dist/index.js"]
