class RequestException extends Error {
    public status: '400' | '404';
    public layer = 'hunt';
    public origin?: { message?: string };
    public meta?: Record<string, any>;

    constructor(
        type: 'Bad Request' | 'Not Found',
        message?: string,
        info?: { origin?: { message?: string }; meta?: Record<string, any> },
    ) {
        super(message);
        const { origin, meta } = info ?? {};
        this.status = type === 'Not Found' ? '404' : '400';
        this.origin = origin;
        this.meta = meta;
    }
}

export default RequestException;
