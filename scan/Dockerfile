FROM python:3.7.2-slim

WORKDIR /usr/src/app

COPY requirements.txt ./
RUN apt-get update
RUN apt install  -y build-essential
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN mkdir market


EXPOSE 5001
RUN ["chmod", "+x", "./gunicorn.sh"]
ENTRYPOINT ["./gunicorn.sh"]