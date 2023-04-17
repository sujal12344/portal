class BadRequestException extends Error {
    public status = 400;
    public origin?: { message?: string };
    public meta?: Record<string, any>;
    public layer = 'cache';

    constructor(message, info: { origin?: { message?: string }; meta?: Record<string, any> } = {}) {
        super(message ?? 'Bad request');
        this.origin = info.origin;
        this.meta = info.meta;
    }
}

export default BadRequestException;
