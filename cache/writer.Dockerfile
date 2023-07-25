FROM node:14 as build-stage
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


FROM node:16-slim
COPY --from=build-stage /app/cache-writer-service/build/ /app/build
COPY ./cache-writer-service/package.json /app/
COPY ./cache-writer-service/tsconfig.json /app/
COPY ./cache-writer-service/tsconfig.production.json /app/
COPY ./cache-writer-service/yarn.lock /app/
COPY ./cache-writer-service/ecosystem.config.js /app
WORKDIR /app/
RUN export NODE_OPTIONS="--max-old-space-size=8000"
RUN yarn --prod && yarn global add pm2
EXPOSE 8005

ENTRYPOINT pwd && ls -lah && pm2-runtime start ecosystem.config.js
