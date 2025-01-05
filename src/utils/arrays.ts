// eslint-disable-next-line import/prefer-default-export
export const shuffle = <T>(array: T[]): T[] => [...array].sort(() => Math.random() - 0.5);
