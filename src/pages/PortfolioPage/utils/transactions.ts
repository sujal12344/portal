import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { AnimalCalls, AnimalType } from '$shared/types/animals';
import { TFunction } from 'react-i18next';
import { ModalConfigsFilterActions } from './types';
import { pluralize } from '$shared/utils';

type TransactionProps = {
    authType: string;
    t: TFunction<'translation', undefined>;
    extraFee;
    animalId?: string;
    transactionCode?: ModalConfigsFilterActions;
    stakeItemColor?: string;
    nftType?: string;
    artefactId?: string;
    itemName?: string;
};

export const selectTransactionByCode = async ({
    authType,
    t,
    extraFee,
    animalId,
    transactionCode,
    stakeItemColor,
    nftType,
    artefactId,
    itemName,
}: TransactionProps) => {
    try {
        if (!transactionCode) throw new Error('No code was sent');
        const artefactTranslation = t(`artefacts.types.${itemName?.replaceAll('-', '_').toLowerCase()}.title`);

        if (transactionCode === ModalConfigsFilterActions.GLASSES && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.lockDuckForHunt,
                authType,
                animalId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.sent_to_duck_hunt', {
                duckName: itemName,
            });
        }
        if (transactionCode === ModalConfigsFilterActions.MANTLE) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.putOnArtefact,
                authType,
                animalId,
                artefactId,
                extraFee,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.sent_to_wars', {
                duckName: itemName,
            });
        }
        if (transactionCode === ModalConfigsFilterActions.FARMING && animalId) {
            if (stakeItemColor === 'P') {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeNftVFarming,
                    authType,
                    animalId,
                    stakeItemColor,
                    extraFee,
                );

                await waitForTransaction();
            } else {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeAnimalNFT,
                    authType,
                    animalId,
                    extraFee,
                    ANIMAL_TYPE_BY_PREFIX[nftType as AnimalType],
                    stakeItemColor,
                );

                await waitForTransaction();
            }
            showSuccessMessage(t, 'portfolio.sent_to_farming', {
                duckName: itemName,
            });
        } else if (transactionCode === ModalConfigsFilterActions.WEAR && artefactId && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.wearItemToDuck,
                authType,
                animalId,
                artefactId,
                extraFee,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.duck_dressed', {
                duckName: itemName,
            });
        } else if (transactionCode === ModalConfigsFilterActions.POTION && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.usePotion,
                authType,
                animalId,
                '',
                artefactId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.duck_potion');
        } else if (transactionCode === ModalConfigsFilterActions.FEED && artefactId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.oneTimeUseFeed,
                authType,
                artefactId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.feed_used');
        } else if (transactionCode === ModalConfigsFilterActions.SHAKE && artefactId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.startShakeIt,
                authType,
                artefactId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.you_shaked_it', { itemName: artefactTranslation });
        } else if (transactionCode === ModalConfigsFilterActions.STAKE_ITEM && artefactId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeItem,
                authType,
                artefactId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.stake_successfully', { itemName: artefactTranslation });
        } else if (transactionCode === ModalConfigsFilterActions.REDEEM_MUTARIUM && artefactId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.redeemMutuarium,
                authType,
                artefactId,
                extraFee,
            );
            await waitForTransaction();

            showSuccessMessage(t, 'portfolio.mutarium_activated');
        }
    } catch (err) {
        transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
    }
};
