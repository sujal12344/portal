export const calculateSuspensionTime = (suspendedTime: number) => {
    const difference = new Date().getTime() - suspendedTime;
    return Math.round(15 - difference / 60000);
};
