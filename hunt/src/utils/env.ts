export const isDevEnv = (): boolean => process.env.NODE_ENV === 'development';

export const isStageEnv = (): boolean => process.env.NODE_ENV === 'staging';

export const isReadonly = (): boolean => !!process.env.READONLY;
