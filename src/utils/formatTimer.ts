// eslint-disable-next-line import/prefer-default-export
export const formatTimer = (timer: string): string => {
    const [hours, minutes, seconds] = timer.split(':').map(Number);
    let days = Math.floor(hours / 24);
    const hoursLeft = hours % 24;

    if (days >= 7) {
        const weeks = Math.floor(days / 7);

        days %= 7;

        return `${weeks}w ${days}d ${hoursLeft}h ${minutes}m`;
    }

    return `${days}d ${hoursLeft}h ${minutes}m ${seconds ?? '0'}s`;
};
