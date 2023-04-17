export const log = (...args: any[]) => {
    console.log(`${process.env.pm_id != null ? `[${process.env.pm_id}]` : ''}[${new Date().toISOString()}]`, ...args);
};
