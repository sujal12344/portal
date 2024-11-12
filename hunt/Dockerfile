FROM node:18 as build-stage
WORKDIR /app/
COPY ./package*.json /app/
COPY ./yarn.lock /app/
COPY ./tsconfig.json /app/
RUN yarn --prod && npm install -g typescript
COPY ./src /app/src
RUN yarn build


FROM node:18-slim
COPY --from=build-stage /app/build/ /app/build
COPY ./package*.json /app/
COPY ./yarn.lock /app/
COPY ./tsconfig.json /app/
COPY ./ecosystem.config.js /app
WORKDIR /app/
ENV NODE_OPTIONS="--max-old-space-size=4000"
RUN yarn
RUN npm install -g pm2 && pm2 install pm2-logrotate
EXPOSE 9001

ENTRYPOINT pwd && ls -lah && pm2-runtime start ecosystem.config.js
