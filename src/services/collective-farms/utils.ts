// eslint-disable-next-line import/prefer-default-export
export const getUnstaked = ({ balance, staked }: { balance: number; staked: number }): number => balance - staked;
