import type { Job } from 'bull';
import apiService from '../../ApiService';
import goldenEggRepository from '../../repository/golden-eggs';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default async function aggregateDuckProductivity(job: Job): Promise<number> {
    const result = await goldenEggRepository.getDuckProductivityByGenotype();
    await apiService.updateDuckProductivity(result);

    return result.length;
}
