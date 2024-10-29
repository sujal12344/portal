import type { Job } from 'bull';
import apiService from '../../ApiService';
import goldenEggRepository from '../../repository/golden-eggs';

export default async function aggregateDuckProductivity(job: Job): Promise<number> {
    const result = await goldenEggRepository.getDuckProductivityByGenotype();
    await apiService.updateDuckProductivity(result);

    return result.length;
}
