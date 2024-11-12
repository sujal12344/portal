FROM node:18 as build-stage
WORKDIR /app/
COPY ./cache-reader-service/package*.json /app/
COPY ./cache-reader-service/tsconfig.json /app/cache-reader-service/
RUN npm install && npm install -g typescript
COPY ./cache-reader-service/src /app/cache-reader-service/src
COPY ./cache-reader-service/package*.json /app/cache-reader-service/
COPY ./cache-common /app/cache-common
WORKDIR /app/cache-reader-service
RUN npm run build


FROM node:18-slim
ENV NODE_OPTIONS="--max-old-space-size=1000"
COPY --from=build-stage /app/cache-reader-service/build/ /app/build
COPY ./cache-reader-service/package*.json /app/
COPY ./cache-reader-service/tsconfig.json /app/
COPY ./cache-reader-service/ecosystem.config.js /app
WORKDIR /app/
RUN npm install
RUN npm install -g pm2 && pm2 install pm2-logrotate
EXPOSE 8005

ENTRYPOINT pwd && ls -lah && pm2-runtime start ecosystem.config.js