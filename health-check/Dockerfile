FROM node:16 as build-stage
WORKDIR /app
COPY package.json /app/
COPY tsconfig.json /app/
COPY yarn.lock /app/
RUN yarn
COPY ./src /app/src
RUN export NODE_OPTIONS="--max-old-space-size=8192"
RUN yarn build


FROM node:16-slim
COPY yarn.lock /app/
COPY --from=build-stage /app/build/ /app/build
WORKDIR /app
COPY --from=build-stage /app/node_modules/ /app/build/node_modules

CMD [ "node", "./build/index.js" ]
