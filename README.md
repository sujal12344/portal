# Ducks portal

## Folder Structure

```
app
└── backend         # folder with backend
└── build           # folder with build
└── public          # folder with global resources (pictures, themes, locales, etc.)
└── scan            # folder with analytic server
└── src             # folder with frontend
```


## Architecture
```
┌─Shared (/shared)────────────────────────────────────────────┐
│ ┌────────┐ ┌───────┐ ┌───────────┐ ┌───────┐ ┌────────────┐ │
│ │ @types │ │ types │ │ constants │ │ enums │ │ structures │ │
│ └────────┘ └───────┘ └───────────┘ └───────┘ └────────────┘ │
│ ┌───────┐                                                   │
│ │ utils │                                                   │
│ └───────┘                                                   │
│ ┌────────┐                                                  │
│ │ domain │                                                  │
│ └────────┘                                                  │
│ ┌──────────┐                                                │
│ │ services │                                                │
│ └──────────┘                                                │
└─────────────────────────────────────────────────────────────┘

┌─Frontend (/src)───────────────────────────────────────────────────────────────────────────────────────────────┐  ┌─Backend (/backend)──────────────────┐
│ ┌───────────┐ ┌─────────┐ ┌───────┐ ┌───────────┐ ┌──────────┐ ┌────────┐ ┌───────┐ ┌────────┐ ┌─deprecared─┐ │  │                                     │
│ │ providers │ │ browser │ │ utils │ │ constants │ │ wrappers │ │ styles │ │ types │ │ assets │ │  features  │ │  │                                     │
│ └───────────┘ └─────────┘ └───────┘ └───────────┘ └──────────┘ └────────┘ └───────┘ └────────┘ └────────────┘ │  │                                     │
│ ┌───────┐ ┌──────────┐                                                                                        │  │ ═════╦═════  ╔═══════╗   ╔══════╗   │
│ │ store =/= services │                                                                                        │  │      ║       ║       ╚╗  ║      ╚═╗ │
│ └───────┘ └──────────┘                                                                                        │  │      ║       ║       ╔╝  ║        ║ │
│ ┌────────────┐                                                                                                │  │      ║       ╠═══════╣   ║        ║ │
│ │ components │                                                                                                │  │      ║       ║       ╚╗  ║        ║ │
│ └─────││─────┘                                                                                                │  │      ║       ║        ║  ║        ║ │
│ ┌─────││─────┐ ┌───────────┐ ┌────────────┐                                                                   │  │      ║       ║       ╔╝  ║      ╔═╝ │
│ │ Routes.tsx │ │ Vendor.ts │ │ history.ts │                                                                   │  │      ╨       ╚═══════╝   ╚══════╝   │
│ └────────────┘ └───────────┘ └────────────┘                                                                   │  │                                     │
│ ┌─────────┐ ┌─────────┐                                                                                       │  │                                     │
│ │ App.tsx │ │ i18n.ts │                                                                                       │  │                                     │
│ └─────────┘ └─────────┘                                                                                       │  │                                     │
│ ┌───────────┐                                                                                                 │  │                                     │
│ │ index.tsx │                                                                                                 │  │                                     │
│ └───────────┘                                                                                                 │  │                                     │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────┘  └─────────────────────────────────────┘
```

## Starting project

-   Clone

    ```bash
        git clone https://github.com/KardanovIR/ducks-portal.git
        cd ducks-portal
    ```

-   Steps to run project:

1. 
    ```
        cd ./scan
        pip install -r requirements.txt (install dep analytic server)
        cd ./scan/app
        python3 index.py (Start analytic server)
    ```

2. Start MongoDB
    ```
        cd ./dev-mongo
        docker-compose up
    ```

3.
    ```
        3.1 ./cache/cache-writer-service
        3.2 yarn install && yarn start
    
        3.3 ./cache/cache-reader-service
        3.4 yarn install && yarn start
    ```

4. Start backend
    ```
        cd ./backend
        yarn install && yarn start
    ```

5. Start frontend
    ```
        cd ./
        yarn install && yarn start
    ```


## Staging setup

[see here](staging/README.md)