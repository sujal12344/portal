import { Schema, type } from '@colyseus/schema';

export default class MatchmakingRoomSchema extends Schema {
    @type('int32')
    public playersCount: number;
}
