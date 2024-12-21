class AuthorizationException extends Error {
    public status: '401' | '403';
    public layer = 'hunt';
    public origin?: { message?: string };
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    public meta?: Record<string, any>;

    constructor(
        type: 'Unauthorized' | 'Forbidden',
        message: string,

        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        info?: { origin?: { message?: string }; meta?: Record<string, any> },
    ) {
        super(message ?? type);
        const { origin, meta } = info ?? {};
        this.status = type === 'Forbidden' ? '403' : '401';
        this.origin = origin;
        this.meta = meta;
    }
}

export default AuthorizationException;
