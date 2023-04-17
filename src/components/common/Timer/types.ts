export interface Time {
    days?: number;
    hours: number;
    minutes: number;
    seconds: number;
    timestampDiff: number;
}

export enum TimeFormatsEnum {
    HH__MM__SS = 'HH_:_MM_:_SS',
    HH_MM_SS = 'HH:MM:SS',
    MM_SS = 'MM:SS',
    DAYS_FULL = 'DD:HH:MM:SS',
}
