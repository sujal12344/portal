import { Error as MongooseError } from 'mongoose';

export function formatValidationError(err: any): Error {
    if (err instanceof MongooseError.ValidationError) {
        const [error] = Object.values(err.errors);

        return new Error(error.message);
    } else {
        return err;
    }
}
