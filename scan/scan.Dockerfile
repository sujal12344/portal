#
FROM python@sha256:cc91315c3561d0b87d0525cb814d430cfbc70f10ca54577def184da80e87c1db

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