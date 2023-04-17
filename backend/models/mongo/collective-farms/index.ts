// import mongoose from 'mongoose'
//
// const COLLECTIVE_FARMS_COLLECTION = 'collective_farms'
//
// export default class MarketplaceModel {
//     public static async set(data: Array<any>): Promise<void> {
//         await mongoose.connection.db.collection(MARKETPLACE_COLLECTION).deleteMany({});
//         await mongoose.connection.db.collection(MARKETPLACE_COLLECTION).insertMany(data);
//     }
//
//     public static get(): Promise<Array<any>> {
//         return mongoose.connection.db.collection(MARKETPLACE_COLLECTION).find({}).toArray();
//     }
//
//     public static async getFromCache(): Promise<Array<any>> {
//         if (!lru.data || !lru.data.length || !lru.ttl || lru.ttl > Date.now()) {
//             const ducks = await this.get()
//             lru.ttl = Date.now() + TTL
//             lru.data = ducks
//             return ducks
//         }
//         return lru.data
//     }
// }
