// import st from
import { TFunction, Trans } from 'react-i18next';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { CardFooter } from '$/components/Cards';
import { SetterOrUpdater } from 'recoil';

interface OnboardingFirstQuestFooterProps {
    authType: string;
    assetId: string;
    name: string;
    t: TFunction<'translation', undefined>;
    setNftId: SetterOrUpdater<string>;
    disabled: boolean;
}

const OnboardingFirstQuestFooter = ({
    authType,
    assetId,
    name,
    t,
    setNftId,
    disabled,
}: OnboardingFirstQuestFooterProps): JSX.Element | null => {
    const handlePetAnimal = async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.questOnePetNft,
                authType,
                assetId,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'slides.quests.first_quest.petted_animal', {
                animalName: name,
            });

            setNftId(assetId);
        } catch (err) {
            transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
        }
    };

    return (
        <CardFooter
            isAuth
            text={<Trans ns="OnboardingPage" i18nKey="slides.quests.first_quest.buttons.pet" />}
            onClick={handlePetAnimal}
            disabled={disabled}
        />
    );
};

export default OnboardingFirstQuestFooter;
