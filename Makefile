#!/usr/bin/make -f

all: frontend backend

.PHONY: check-yarn frontend run-frontend backend run-backend run-mongo analytics \
		cache-writer cache-reader run-analytics run-cache-writer run-cache-reader \
		fetch-tags

fetch-tags:
	git tag -d current@staging web/current scan/current hunt/current cache-reader/current cache-writer/current \
web/staging/current scan/staging/current hunt/staging/current cache-reader/staging/current cache-writer/staging/current \
images/current images/staging/current
	git fetch --prune-tags --tags

check-yarn:
	if ! command -v yarn; then npm -g install yarn; fi

analytics:
	cd ./scan && pip3 install -r requirements.txt
run-analytics: analytics
	cd ./scan/app && python3 index.py

frontend: check-yarn
	@bash -c "CXXFLAGS=\"--std=c++17\" yarn install"
run-frontend: frontend
	yarn start

run-mongo:
	cd ./dev-mongo && docker-compose up;

cache-writer: check-yarn
	cd ./cache/cache-writer-service && yarn install
run-cache-writer: cache-writer
	cd ./cache/cache-writer-service && yarn start

cache-reader: check-yarn
	cd ./cache/cache-reader-service && yarn install
run-cache-reader: cache-reader
	cd ./cache/cache-reader-service && yarn start

duck-hunt: check-yarn
	cd ./hunt && yarn install && cd ../
run-duck-hunt: duck-hunt
	cd ./hunt && yarn start

backend: check-yarn
	cd ./backend && yarn install && cd ../
run-backend: backend
	cd ./backend && yarn start

migration:
	@read -p "Enter the name for migration: " name; \
	cd ./backend && yarn install && yarn migrate-mongo create $$name;


run-backend-prod: backend
	cd ./backend && yarn start:backend:local-prod
everything: frontend backend analytics cache-writer cache-reader
