interface IGestureDetectionService {
    init(): Promise<void>;
    detectGesture(image: string): Promise<string>;
    checkLiveness(address: string): Promise<{ status: 'ok' | 'failed'; gesture?: string; emoji?: string }>;
    verifyLiveness(address: string, screenshot: string, hadSalt: boolean): Promise<{ status: 'ok' | 'failed' }>;
}

export default IGestureDetectionService;
