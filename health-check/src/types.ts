export interface ServiceHealthResult {
    name: string;
    status: 'Healthy';
    database: 'Healthy' | 'Not Connected';
    dependencies: object;
    duration: number;
    upTime: number;
    date: string;
}

export enum EServices {
    Web = 'Web',
    Cache = 'Cache',
    Hunt = 'Hunt',
    Game = 'Game',
}
