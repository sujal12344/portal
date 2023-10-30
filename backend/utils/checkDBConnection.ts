import { connection, ConnectionStates } from 'mongoose';

export function checkDBConnection(): boolean {
    return connection.readyState === ConnectionStates.connected;
}

export default checkDBConnection;
