FROM oven/bun:1.4.2-alpine AS bun

# Next.js runs on Node; Bun installs packages and runs the scripts.
FROM node:24-alpine

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun

WORKDIR /app

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY . .

EXPOSE 3000

CMD ["bun", "run", "dev"]
