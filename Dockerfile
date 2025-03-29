
FROM node:20-slim AS build-stage-vite-20

WORKDIR /app
COPY ./locar-1.0.0.tgz /app/
COPY package.json /app/
COPY tsconfig.json /app/
COPY vite.config.ts /app/
COPY vite-env.d.ts /app/
COPY yarn.lock /app/

RUN yarn
COPY ./public /app/public
COPY ./src /app/src
COPY ./backend /app/backend
COPY ./shared /app/shared
COPY ./*.js /app/
COPY ./.env.production /app/
#COPY ./.env.development /app/
COPY index.html /app/
RUN export NODE_OPTIONS="--max-old-space-size=12000"
RUN yarn build


FROM node:20-slim AS build-stage-20
RUN apt-get update \
    && apt-get install -y wget gnupg \
    && wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
    && sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list' \
    && apt-get update \
    && apt-get install -y google-chrome-stable fonts-ipafont-gothic fonts-wqy-zenhei fonts-thai-tlwg fonts-kacst fonts-freefont-ttf libxss1 libxshmfence1 libglu1 \
      --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*
#COPY ./locar-1.0.0.tgz /app/
ENV NODE_OPTIONS="--max-old-space-size=4000"
RUN npm install pm2 -g && pm2 install pm2-logrotate
COPY yarn.lock /app/
COPY --from=build-stage-vite-20 /app/build/ /app/build
COPY ./src /app/src
COPY ./backend /app/backend
COPY ./shared /app/shared
COPY tsconfig.json /app/
WORKDIR /app/backend
RUN yarn --prod


#RUN apt-get update && apt-get install -yq libgconf-2-4
#
#RUN apt-get update \
#    && apt-get install -y wget gnupg \
#    && wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
#    && sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list' \
#    && apt-get update \
#    && apt-get install -y google-chrome-stable fonts-ipafont-gothic fonts-wqy-zenhei fonts-thai-tlwg fonts-kacst fonts-freefont-ttf libxss1 \
#      --no-install-recommends \
#    && rm -rf /var/lib/apt/lists/*
#
# It's a good idea to use dumb-init to help prevent zombie chrome processes.
#ADD https://github.com/Yelp/dumb-init/releases/download/v1.2.2/dumb-init_1.2.2_amd64 /usr/local/bin/dumb-init
#RUN chmod +x /usr/local/bin/dumb-init


#RUN npm i puppeteer \
#    && groupadd -r pptruser && useradd -r -g pptruser -G audio,video pptruser \
#    && mkdir -p /home/pptruser/Downloads \
#    && chown -R pptruser:pptruser /home/pptruser \
#    && chown -R pptruser:pptruser /app/backend/node_modules

RUN yarn build:backend
#RUN npm i -g puppeteer

ENTRYPOINT ["/app/backend/init-web.sh"]
