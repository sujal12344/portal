FROM node:16 as build-stage
WORKDIR /app
COPY ./patches /app/patches
COPY package.json /app/
COPY tsconfig.json /app/
COPY yarn.lock /app/
RUN yarn install
COPY ./public /app/public
COPY ./src /app/src
COPY ./shared /app/shared
COPY ./*.js /app/
COPY ./configs /app/configs
RUN export NODE_OPTIONS="--max-old-space-size=16000"
RUN yarn build

FROM nikolaik/python-nodejs:python3.7-nodejs14
RUN apt update && apt upgrade -y && \
  apt install software-properties-common dirmngr gnupg wget -y && \
  wget -qO - https://www.mongodb.org/static/pgp/server-4.4.asc | apt-key add - && \
  echo "deb http://repo.mongodb.org/apt/debian buster/mongodb-org/4.4 main" | tee /etc/apt/sources.list.d/mongodb-org-4.4.list && \
  apt update && apt install mongodb-org -y

COPY scanOld /app/scan
WORKDIR /app/scan
RUN pip3 install -r requirements.txt
WORKDIR /app/scan/app
RUN nohup python3 index.py &

COPY ./cache /app/cache
WORKDIR /app/cache/cache-reader-service
RUN yarn install
WORKDIR /app/cache/cache-writer-service
RUN yarn install

COPY ./hunt /app/hunt
WORKDIR /app/hunt
RUN yarn install

COPY ./backend /app/backend
COPY ./shared /app/shared
COPY ./public /app/public
COPY ./configs /app/configs
COPY ./scripts /app/scripts
COPY --from=build-stage /app/build/ /app/build

WORKDIR /app/backend
RUN yarn install

COPY package.json /app/
COPY tsconfig.json /app/
COPY yarn.lock /app/
COPY config-overrides.js /app/
COPY ./src /app/src
COPY ./patches /app/patches
WORKDIR /app
RUN yarn install

COPY .prettierrc /app/
COPY .prettierignore /app/
COPY .eslintrc.js /app/
COPY .eslintignore /app/
COPY ./dev-mongo /app/dev-mongo

WORKDIR /app
RUN export NODE_OPTIONS="--max-old-space-size=8192"

ENTRYPOINT NODE_ENV=development ENV_TYPE=development yarn run-dev
