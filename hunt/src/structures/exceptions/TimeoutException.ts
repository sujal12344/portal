class TimeoutException extends Error {
    public status = '504';
    public layer = 'hunt';

    constructor(message?: string) {
        super(message);
    }
}

export default TimeoutException;
