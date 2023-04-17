#!/bin/sh

rm -rf /app/public
mkdir -p /app/public
cp -a /app/build/. /app/public/

pm2-runtime /app/backend/ecosystem.config.js --only BACKEND
