FROM python:3.10-slim

WORKDIR /usr/src/app

COPY requirements.txt ./
RUN apt-get update
RUN apt install  -y build-essential
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN rm -rf *.lock
RUN mkdir market
RUN mkdir cache


EXPOSE 5001
RUN ["chmod", "+x", "./gunicorn.sh"]
ENTRYPOINT ["./gunicorn.sh"]