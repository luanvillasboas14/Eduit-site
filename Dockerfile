# check=skip=SecretsUsedInArgOrEnv
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ARG VITE_GA_MEASUREMENT_ID
ARG VITE_SITE_URL
ENV VITE_GA_MEASUREMENT_ID=$VITE_GA_MEASUREMENT_ID
ENV VITE_SITE_URL=$VITE_SITE_URL
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY server ./server
ARG VITE_SITE_URL
ENV VITE_SITE_URL=$VITE_SITE_URL
ENV NODE_ENV=production
ENV PORT=80
EXPOSE 80
CMD ["node", "server/index.js"]
