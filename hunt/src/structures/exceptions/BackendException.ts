class BackendException extends Error {
    public status = '502';
    public origin: { message?: string };
    public layer = 'hunt';

    constructor(error: { message?: string }) {
        super(error.message);
        this.origin = error;
    }
}

export default BackendException;
