FROM ghcr.io/puppeteer/puppeteer:latest
WORKDIR /app
USER root
COPY image-service/package.json /app/
COPY image-service/yarn.lock /app/
COPY image-service/tsconfig.json /app/
RUN yarn --prod && yarn global add pm2
COPY image-service/*.js /app/
COPY image-service/src /app/src
COPY shared /shared
RUN yarn build
EXPOSE 8010

ENTRYPOINT pwd && ls -lah && pm2-runtime start ecosystem.config.js
