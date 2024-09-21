import process from 'process';
import huntDiscountsRepository from '../repository/hunt-discounts';
import ropeService from '../services/rope';

const processStartTime = new Date();

interface ServiceHealthResult {
    name: string;
    status: 'Healthy';
    database: 'Healthy' | 'Not Connected';
    dependencies: object;
    duration: number;
    upTime: number;
    date: string;
    userMethods: object;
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
    //TODO: IMRPOVE THIS, add here more usefull checks
    const address = '3PP1x7WrpDhwvRkbC85WpzBe3xcanUDY4mY';
    const discount = await huntDiscountsRepository.getRopeDiscount(address);
    return {
        name,
        status: 'Healthy',
        database: isDBConnected ? 'Healthy' : 'Not Connected',
        dependencies,
        duration,
        upTime: upTimeInSeconds,
        date: new Date().toISOString(),
        userMethods: {
            address,
            discount,
        },
    };
}

export default checkServiceHealth;
