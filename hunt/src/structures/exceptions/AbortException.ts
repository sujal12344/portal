class AbortException extends Error {
    public status = '500';
    public layer = 'hunt';

    constructor() {
        super('The request has been aborted');
    }
}

export default AbortException;
