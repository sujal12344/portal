import { isAddress } from '$shared/domain/guards';
// TODO: CHECK IF IS IT FOR THE LEGACY GAME METARACE, AND IF IS IT, REMOVE FROM THE CODE
export const AVAILABLE_HOSTS =
    process.env.NODE_ENV === 'production'
        ? [
              { host: 'game-server1.wavesducks.com', port: 7001 },
              { host: 'game-server2.wavesducks.com', port: 7002 },
              { host: 'game-server3.wavesducks.com', port: 7003 },
              { host: 'game-server4.wavesducks.com', port: 7004 },
          ]
        : [
              { host: 'game-server1.staging.wavesducks.com', port: 7001 },
              { host: 'game-server2.staging.wavesducks.com', port: 7002 },
              { host: 'game-server3.staging.wavesducks.com', port: 7003 },
              { host: 'game-server4.staging.wavesducks.com', port: 7004 },
          ];

const GAME_SERVER_INSTANCES = process.env.GAME_SERVER_INSTANCES || 1;
const GAME_SERVER_HOST = process.env.GAME_SERVER_HOST || 'localhost';
const servers: string[] =
    process.env.NODE_ENV === 'development' && !process.env.IS_STAGING
        ? [`${GAME_SERVER_HOST}:8000`]
        : Array.apply(null, Array(parseInt(GAME_SERVER_INSTANCES as any, 10) || 1)).map(
              (_, idx) => `${AVAILABLE_HOSTS[idx].host}`,
          );

console.log('Servers:', servers);

if (process.env.GAME_SERVER_HOST) {
    console.log('Available game servers:');
    servers.forEach((server) => console.log(server));
}

export default class MetaServerService {
    private static SERVERS: string[] = servers;

    public static get isMetaServer(): boolean {
        if (process.env.IS_STAGING) {
            return !!process.env.IS_META_SERVER;
        }
        return process.env.NODE_ENV === 'production' ? !!process.env.GAME_SERVER_HOST : true;
    }

    public static getServerByUserAddress(): string {
        // return this.SERVERS[Math.floor(this.addressFloat(address) * this.SERVERS.length)];
        // Workaround to get all players in 1 waiting queue, only 1 server used like this
        return this.SERVERS[0];
    }

    private static addressFloat(address: string): number {
        let i = 0;
        let hash = 0;

        if (!isAddress(address)) return 0;

        while (i < address.length) hash = (hash << 5) + hash + address.charCodeAt(i++);

        return Math.abs(((hash * 10) % 0x7fffffff) / 0x7fffffff);
    }
}
