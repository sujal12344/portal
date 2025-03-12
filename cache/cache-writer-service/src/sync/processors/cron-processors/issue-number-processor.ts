import {
    CaninePropsModel,
    DuckPropsModel,
    EaglePropsModel,
    FelinePropsModel,
    MutantPropsModel,
    NftsModel,
    TurtlePropsModel,
} from '../../../../../cache-common/models';
import { AnimalPrefixes } from '../../../../../cache-common/types';

const issueNumberAnimalProcessor = async (type: string, model) => {
    console.log('Starting issue number processor - animal type:', type);

    try {
        const nftsCollection = await NftsModel.find({
            $and: [{ type }, { createdAt: { $exists: true } }],
        })
            .lean()
            .sort({ createdAt: 1, assetId: 1 })
            .exec();

        const bulkOps = [];

        if (type !== AnimalPrefixes.MTNT) {
            let issueNumber = 1;
            for (const document of nftsCollection) {
                bulkOps.push({
                    updateOne: {
                        filter: { assetId: document.assetId },
                        update: { $set: { issueNumber: issueNumber } },
                    },
                });
                issueNumber++;
            }
        } else {
            for (const document of nftsCollection) {
                const mutantNumber = document.name.split('-')[1];
                bulkOps.push({
                    updateOne: {
                        filter: { assetId: document.assetId },
                        update: { $set: { issueNumber: mutantNumber } },
                    },
                });
            }
        }

        if (bulkOps.length > 0) {
            await model.bulkWrite(bulkOps);
        }

        console.log('Sequential numbers assigned successfully.');
        console.log('Finishing issue number processor');

        return { success: true };
    } catch (error) {
        console.error('Error in issue number processor:', error);
        return { success: false, error: error.message };
    }
};

const issueNumberProcessor = async () => {
    try {
        await issueNumberAnimalProcessor(AnimalPrefixes.DUCK, DuckPropsModel);
        await issueNumberAnimalProcessor(AnimalPrefixes.TRTL, TurtlePropsModel);
        await issueNumberAnimalProcessor(AnimalPrefixes.MTNT, MutantPropsModel);
        await issueNumberAnimalProcessor(AnimalPrefixes.CANI, CaninePropsModel);
        await issueNumberAnimalProcessor(AnimalPrefixes.FELI, FelinePropsModel);
        await issueNumberAnimalProcessor(AnimalPrefixes.EAGL, EaglePropsModel);
    } catch (error) {
        return { success: false, error: error.message };
    }
};

export default issueNumberProcessor;
