import { model, Schema } from 'mongoose';

const WhitelistSchema = new Schema({
    address: { type: Schema.Types.String, unique: true },
});

const WhitelistModel = model('Whitelist', WhitelistSchema);

export default WhitelistModel;
