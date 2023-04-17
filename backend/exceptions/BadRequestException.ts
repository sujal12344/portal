class BadRequestException extends Error {
    public status = 400;

    public origin?: { message?: string };

    public meta?: Record<string, any>;

    public layer = 'backend';

    constructor(message: string, info: { origin?: { message?: string }; meta?: Record<string, any> } = {}) {
        super(message ?? 'Bad Request');
        this.origin = info.origin;
        this.meta = info.meta;
    }
}

export default BadRequestException;
