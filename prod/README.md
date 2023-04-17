# Ducks portal production

## Setup production

Domains list defined in 'init-letsencrypt-prod.sh' and 'prod/nginx-conf/nginx.conf'.

All certificates automatically will be renewal. Nginx reload its configuration (and certificates) every six hours in the background and launches nginx in the foreground.

-   Generate ssl certificates for production domains

    ```bash
        ./init-letsencrypt-prod.sh
    ```

-   Docker-compose Me Up!

    ```bash
        docker-compose up -d
    ```
