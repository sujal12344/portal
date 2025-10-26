FROM node:20
WORKDIR /app
COPY package.json /app/
COPY tsconfig.json /app/
RUN npm install
ENTRYPOINT NODE_ENV=development ENV_TYPE=development npm run start