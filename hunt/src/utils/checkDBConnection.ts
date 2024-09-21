import { connection, ConnectionStates } from 'mongoose';

export function checkDBConnection() {
    //TODO we need to check together with the health if the height is ok
    return connection.readyState === ConnectionStates.connected;
}

export default checkDBConnection;
