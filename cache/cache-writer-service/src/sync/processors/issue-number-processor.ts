import { DuckPropsModel, MutantPropsModel, NftsModel, TurtlePropsModel } from '../../../../cache-common/models';
import CaninePropsModel from '../../../../cache-common/models/canine-props';
import FelinePropsModel from '../../../../cache-common/models/feline-props';

const issueNumberAnimalProcessor = async (type: string, model) => {
    console.log('Starting issue number processor - animal type:', type);

    try {
        const nftsCollection = await NftsModel.find({
            $and: [{ type }, { createdAt: { $exists: true } }],
        })
            .lean()
            .sort({ createdAt: 1, assetId: 1 })
            .exec();

        let issueNumber = 1;

        for (const document of nftsCollection) {
            if (type !== 'MTNT') {
                const update = await model.updateOne(
                    { assetId: document.assetId },
                    { $set: { issueNumber: issueNumber } },
                );
                if (update.acknowledged && update.matchedCount) {
                    issueNumber++;
                }
            } else {
                const mutantNumber = document.name.split('-')[1];
                await model.updateOne({ assetId: document.assetId }, { $set: { issueNumber: mutantNumber } });
            }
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
        await issueNumberAnimalProcessor('DUCK', DuckPropsModel);
        await issueNumberAnimalProcessor('TRTL', TurtlePropsModel);
        await issueNumberAnimalProcessor('MTNT', MutantPropsModel);
        await issueNumberAnimalProcessor('CANI', CaninePropsModel);
        await issueNumberAnimalProcessor('FELI', FelinePropsModel);
    } catch (error) {
        return { success: false, error: error.message };
    }
};

export default issueNumberProcessor;
