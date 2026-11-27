# syntax=docker/dockerfile:1
# Szpakudle: obraz produkcyjny (Nuxt 4 / Nitro node-server).

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# skrypty (nuxt prepare) odpalą się dopiero przy buildzie, gdy jest już cały kod
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
# .output zawiera serwer i wszystkie potrzebne zależności, node_modules nie jest potrzebne
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
