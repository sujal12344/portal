import migrateMongo from 'migrate-mongo';

import { cacheMongoose } from './models/mongo';

const isMasterProcess = process.env.pm_id ? parseInt(process.env.pm_id, 10) === 0 : true;

const migrateDb = async (): Promise<void> => {
    if (!isMasterProcess) {
        return;
    }
    await cacheMongoose.asPromise();
    const client = cacheMongoose.getClient();

    return migrateMongo.up(client.db(), client).then((migrated) => {
        // eslint-disable-next-line no-console
        migrated.forEach((fileName) => console.log('Migrated:', fileName));
    });

    //    migrateMongo.down(client.db(), client).then((migrated) => {
    //        migrated.forEach((fileName) => console.log('Revert migration:', fileName));
    //    });
};

export default migrateDb;
