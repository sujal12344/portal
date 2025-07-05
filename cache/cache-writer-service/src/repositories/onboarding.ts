import OnboardingModel from '../../../cache-common/models/onboarding';

const onboardingRepository = {
    upsertUser: async (
        addressId: string,
        data: { firstQuest?: number; secondQuest?: number; thirdQuest?: number },
    ): Promise<void> => {
        const updateData: Record<string, any> = {};
        if (data.firstQuest !== undefined) {
            updateData.quest1CompletedAmount = data.firstQuest;
        }
        if (data.secondQuest !== undefined) {
            updateData.quest2CompletedAmount = data.secondQuest;
        }
        if (data.thirdQuest !== undefined) {
            updateData.quest3IsCompleted = !!data.thirdQuest;
        }

        await OnboardingModel.updateOne({ addressId }, { $set: updateData }, { upsert: true }).exec();
    },
};

export default onboardingRepository;
