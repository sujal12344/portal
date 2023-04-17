import mongoose from 'mongoose';

// TODO: this is the only working solution for test.
// Probably it's worth it to set up global init script for jest, where to mock this mongoose
export const cacheMongoose = mongoose.connection;
