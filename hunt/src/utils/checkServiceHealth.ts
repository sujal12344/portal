import process from 'process';

const processStartTime = new Date();

interface ServiceHealthResult {
    name: string;
    status: 'Healthy';
    database: 'Healthy' | 'Not Connected';
    dependencies: object;
    duration: number;
    upTime: number;
    date: string;
}

interface ServiceHealthArgs {
    name: string;
    dependencies: object;
    isDBConnected: boolean;
}

export async function checkServiceHealth({
    name,
    dependencies,
    isDBConnected,
}: ServiceHealthArgs): Promise<ServiceHealthResult> {
    const startTime = process.hrtime();
    const upTimeInMilliseconds = new Date().getTime() - processStartTime.getTime();
    const upTimeInSeconds = Math.floor(upTimeInMilliseconds / 1000);

    const endTime = process.hrtime(startTime);
    const duration = (endTime[0] * 1e9 + endTime[1]) / 1e6; // Duration in milliseconds

    return {
        name,
        status: 'Healthy',
        database: isDBConnected ? 'Healthy' : 'Not Connected',
        dependencies,
        duration,
        upTime: upTimeInSeconds,
        date: new Date().toISOString(),
    };
}

export default checkServiceHealth;
