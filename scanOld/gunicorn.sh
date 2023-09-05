#!/bin/sh
gunicorn --chdir app index:app -w "${WORKERS:=4}" --threads "${THREADS:=4}" -b 0.0.0.0:5001
