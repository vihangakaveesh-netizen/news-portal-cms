FROM node:25-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build && chown -R node:node /app

USER node

EXPOSE 3000
ENV PORT=3000

CMD ["npm", "start"]
