export const getUnstaked = ({ balance, staked }: { balance: number; staked: number }): number => balance - staked;
