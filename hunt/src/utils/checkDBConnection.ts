import { connection, ConnectionStates } from 'mongoose';

export function checkDBConnection() {
    return connection.readyState === ConnectionStates.connected;
}

export default checkDBConnection;
