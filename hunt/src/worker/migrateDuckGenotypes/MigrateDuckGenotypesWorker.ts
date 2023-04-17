import GoldenEggModel from '../../database/models/golden-eggs';
import apiService from '../../ApiService';
import type { Job } from 'bull';

export default async function migrateDuckGenotypeWorker(job: Job): Promise<{ total: number; modified: number }> {
    const total = await GoldenEggModel.find({ createdByDuckGenotype: { $exists: false } }).count();
    const result = {
        total,
        modified: 0,
    };

    if (result.total === 0) {
        return result;
    }

    const [ducks, duckProps] = await Promise.all([
        GoldenEggModel.aggregate([
            { $match: { createdByDuckGenotype: null } },
            { $group: { _id: '$createdByDuckId' } },
        ]),
        apiService.getDuckProps(),
    ]);

    for (const duck of ducks) {
        const genotype = duckProps[duck._id]?.genotype;

        if (!genotype) {
            job.progress({
                duckId: duck._id,
                eggsCount: 0,
                genotype: null,
            });
            continue;
        }

        const { modifiedCount } = await GoldenEggModel.updateMany(
            { createdByDuckId: duck._id },
            { $set: { createdByDuckGenotype: genotype } },
        );

        job.progress({
            duckId: duck._id,
            eggsCount: modifiedCount,
            genotype,
        });

        result.modified += modifiedCount;
    }

    return result;
}
