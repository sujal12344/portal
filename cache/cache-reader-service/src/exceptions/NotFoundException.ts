class NotFoundException extends Error {
    public status = 404;
    public origin?: { message?: string };
    public meta?: Record<string, any>;
    public layer = 'cache';

    constructor(message, info: { origin?: { message?: string }; meta?: Record<string, any> } = {}) {
        super(message ?? 'Not found');
        this.origin = info.origin;
        this.meta = info.meta;
    }
}

export default NotFoundException;
