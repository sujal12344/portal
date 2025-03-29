FROM node:20-slim AS build-stage-vite-20
WORKDIR /app
COPY tsconfig.json /app/
COPY package.json /app/
COPY vite.config.ts /app/
COPY vite-env.d.ts /app/
COPY yarn.lock /app/
COPY ./locar-1.0.0.tgz /app/
RUN yarn
COPY ./public /app/public
COPY ./src /app/src
COPY ./backend /app/backend
COPY ./shared /app/shared
COPY ./*.js /app/
COPY ./.env.development /app/
COPY ./.env.development /app/.env
COPY index.html /app/
RUN export NODE_OPTIONS="--max-old-space-size=12000"
RUN export VITE_NODE_ENV="DEVELOPMENT"
RUN yarn build:staging


FROM node:20-slim AS build-stage:20
RUN apt-get update \
  && apt-get install -y wget gnupg \
  && wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
  && sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list' \
  && apt-get update \
  && apt-get install -y google-chrome-stable fonts-ipafont-gothic fonts-wqy-zenhei fonts-thai-tlwg fonts-kacst fonts-freefont-ttf libxss1 libxshmfence1 libglu1 \
  --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*
RUN npm install pm2 -g && pm2 install pm2-logrotate
COPY tsconfig.json /app/
COPY yarn.lock /app/
COPY ./src /app/src
COPY --from=build-stage-vite-20 /app/build/ /app/build
COPY ./backend /app/backend
COPY ./shared /app/shared
WORKDIR /app/backend
RUN yarn --prod

RUN yarn build:backend:staging
CMD ["pm2-runtime", "ecosystem.config.js", "--only", "BACKEND"]
