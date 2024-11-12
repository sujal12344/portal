FROM node:18 as build-stage
WORKDIR /app/
COPY ./cache-writer-service/package.json /app/
COPY ./cache-writer-service/yarn.lock /app/
COPY ./cache-writer-service/tsconfig.json /app/cache-writer-service/
COPY ./cache-writer-service/tsconfig.production.json /app/cache-writer-service/
RUN yarn --prod && yarn global add typescript
COPY ./cache-writer-service/src /app/cache-writer-service/src
COPY ./cache-writer-service/package.json /app/cache-writer-service/
COPY ./cache-writer-service/yarn.lock /app/cache-writer-service/
COPY ./cache-common /app/cache-common
WORKDIR /app/cache-writer-service
RUN yarn build


FROM node:18-slim
COPY --from=build-stage /app/cache-writer-service/build/ /app/build
COPY ./cache-writer-service/package.json /app/
COPY ./cache-writer-service/tsconfig.json /app/
COPY ./cache-writer-service/tsconfig.production.json /app/
COPY ./cache-writer-service/yarn.lock /app/
COPY ./cache-writer-service/ecosystem.config.js /app
WORKDIR /app/
ENV NODE_OPTIONS="--max-old-space-size=12000"
RUN yarn --prod && yarn global add pm2 && pm2 install pm2-logrotate
EXPOSE 8005

ENTRYPOINT pwd && ls -lah && pm2-runtime start ecosystem.config.js
