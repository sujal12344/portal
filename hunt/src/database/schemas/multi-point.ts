import { Schema } from 'mongoose';

import { LocationTypesEnum } from '../../config/types';

const multiPointSchema = new Schema({
    type: {
        type: String,
        enum: LocationTypesEnum,
        required: true,
    },
    coordinates: {
        type: [[Number, Number]],
        required: true,
    },
});

export default multiPointSchema;
