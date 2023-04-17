import { model, Schema } from 'mongoose';

import type { IHuntSkill } from '../../config/types';

const { Types } = Schema;

const huntSkillScheme = new Schema<IHuntSkill>({
    id: { type: Types.String, required: true, index: true, unique: true },
    skill: { type: Types.String, required: true, index: true },
    position: [{ type: Types.Number, required: true }],
    bonus: { type: Types.Number, required: true },
    refs: [{ type: Types.String, required: true }],
    enabled: { type: Types.Boolean },
});

const HuntSkillModel = model<IHuntSkill>('HuntSkill', huntSkillScheme, 'hunt-skills');

export default HuntSkillModel;
