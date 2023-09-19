# Duck Wars backend 
- Production server accessible via 
    ```
        ssh <username>@wavesducks-htz-fsn1-1.wvservices.com
    ```
- Uses pm2 with an ecosystem file which contains the configuration to run multiple applications. See official documentation for more info. (https://pm2.keymetrics.io/docs/usage/quick-start/#ecosystem-file)

- pm2 comes with some monitoring tools. See official documentation for more info. (https://pm2.keymetrics.io/docs/usage/monitoring/#monitoring-cpumemory)

Note: the ecosystem file does not seem to want to use environment variables, although they are set in the file. Make sure to provide alternatives with hard coded values.

## General mechanics
The backend is responsible for handling the Duck Wars game. This project is built around the Colyseus framework. See official documentation for more info. (https://docs.colyseus.io/colyseus/) The main responsibilities are providing 'match making rooms' and 'fight rooms' for users.

## Update backend on server:
1. Disable match making for users (Users currently in queue or in game continue playing)
    ```
        redis-cli set "MATCHMAKING_DISABLED" "1"
    ```
2. Update code base
    ```
        git pull
    ```
3. Go to backend folder
    ```
        cd /projects/ducks-portal/backend/
    ```
4. Build project
    ```
        yarn install && yarn build:game
    ```
5. Remove previous pm2 application instances and start new required instances
    ```
        pm2 delete all && pm2 start ecosystem.config.js --only="GAME_METASERVER,GAME_STANDALONE,GAME_WORKER"
    ```
    In case of changes, reload might work too (Supposedly ensures continues availability towards users whilst updating the instances):
    ```
        pm2 reload ecosystem.config.js --only="GAME_METASERVER,GAME_STANDALONE,GAME_WORKER"
    ```
6. Re-enable match making for users
    ```
        redis-cli del "MATCHMAKING_DISABLED"
    ```

## BullMQ workers
There are 2 workers performing continuous tasks as long as the server is up.

### DuckWorker
- Located at backend/game/bullmq/workers/DuckWorker.ts
- The DuckWorker is responsible for updating some of the duck related data in the database.
- Also ensures that ducks who get 'stuck' during the game flow, are released if possible.
- Used queue DuckQueue.

### LapWorker
- Located at backend/game/bullmq/workers/LapWorker.ts
- The LapWorker is responsible for handling the Duck Wars laps. Each day is a lap, so each lap is ~24 hours.
- The last 20 minutes new games can't be started, but the round will continue in case a game was already in progress.
- Also responsible for performing the rewards payout.
- Uses queue LapQueue.

### bull-repl
In need of manual interference, it is possible to get access to the bull queues with the bull-repl command line tool. See official documentation for more info. (https://www.npmjs.com/package/bull-repl)

1. Start bull-repl
    ```
        bull-repl
    ```
2. Connect to a queue (assuming current redis port)
    ```
        bull-repl connect -u redis://redis:6379 DuckQueue
        or
        bull-repl connect -u redis://redis:6379 LapQueue
    ```
3. Perform manual actions. The action names have to match with the actions provided in the workers. Some examples:
    ```
        add -n ACTIVATE_LAP null
        or
        add -n CALCULATE_POOL_REWARDS '{"dryRun": true}'
        or
        add -n CALCULATE_POOL_REWARDS '{"tillLapDate": "2023-03-01T13:00:00.000+00:00"}'
    ```

## Suspension mechanics
If a user gets suspended, a key gets added to the redis cache. The key contains 'SUSPENDED_' and the address of the user, example: 'SUSPENDED_3P52yhwsTzAwo8dPDQZ1NhvTjeXiHhbnriU'. Currently a user will get suspended upon leaving an active fight. (Bugs might cause users to get suspended when it should not happen.)

- Get all suspended keys
    ```
        redis-cli KEYS "SUSPENDED_*"
    ```
- Remove all suspended keys (Clears suspension for all)
    ```
        redis-cli KEYS "SUSPENDED_*" | xargs redis-cli DEL
    ```
