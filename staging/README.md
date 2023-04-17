# Ducks portal staging

## Setup staging

Domains list defined in 'init-letsencrypt.sh' and 'staging/nginx-conf/nginx.conf'.

All certificates automatically will be renewal. Nginx reload its configuration (and certificates) every six hours in the background and launches nginx in the foreground.

-   Generate ssl certificates for staging domains

    ```bash
        ./init-letsencrypt.sh
    ```

-  Docker-compose Me Up!

    ```bash
        docker-compose --file docker-compose.dev.yml up -d
    ```
