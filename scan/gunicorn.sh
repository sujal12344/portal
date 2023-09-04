#!/bin/sh
gunicorn 'scan2.flask_app:create_app()' -w "${WORKERS:=2}" --threads "${THREADS:=2}" -b 0.0.0.0:5001 --preload
