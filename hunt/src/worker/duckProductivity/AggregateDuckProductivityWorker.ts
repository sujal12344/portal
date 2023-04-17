import goldenEggRepository from '../../repository/golden-eggs';
import apiService from '../../ApiService';
import type { Job } from 'bull';

export default async function aggregateDuckProductivity(job: Job): Promise<number> {
    const result = await goldenEggRepository.getDuckProductivityByGenotype();
    await apiService.updateDuckProductivity(result);

    return result.length;
}
