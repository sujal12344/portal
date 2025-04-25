import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { TFunction } from 'react-i18next';
import { ModalConfigsFilterActions } from './types';
import { ArtefactType } from '$shared/types';
import { IArtefactV2 } from '$shared/types/items';
import { ANIMAL_PREFIXES } from '$shared/enums';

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
    artefact?: IArtefactV2;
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
    artefact,
}: TransactionProps) => {
    try {
        const addArtefacts = ['ART-POMP'];
        if (!transactionCode) throw new Error('No code was sent');
        const artefactName =
            itemName?.toLowerCase().replaceAll('-', '_') ?? artefact?.name.toLowerCase().replaceAll('-', '_');
        const artefactTranslation = t(`artefacts.types.${artefactName}.title`);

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
        } else if (transactionCode === ModalConfigsFilterActions.MANTLE) {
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
        } else if (transactionCode === ModalConfigsFilterActions.FARMING && animalId) {
            const animalType = ANIMAL_TYPE_BY_PREFIX[nftType as AnimalType];
            if (stakeItemColor === 'P') {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeNftVFarming,
                    authType,
                    animalId,
                    stakeItemColor,
                    extraFee,
                );

                await waitForTransaction();
            } else if (animalType === AnimalType.MUTANTS) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeMutantNFT,
                    authType,
                    animalId,
                    extraFee,
                );

                await waitForTransaction();
            } else {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeAnimalNFT,
                    authType,
                    animalId,
                    extraFee,
                    animalType,
                    stakeItemColor,
                );

                await waitForTransaction();

                showSuccessMessage(t, 'portfolio.sent_to_farming', {
                    duckName: itemName,
                });
            }
        } else if (transactionCode === ModalConfigsFilterActions.VEGG_FARMING && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeNftVFarming,
                authType,
                animalId,
                stakeItemColor,
                extraFee,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.sent_to_farming', {
                duckName: itemName,
            });
        } else if (transactionCode === ModalConfigsFilterActions.WEAR && artefact && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                addArtefacts.includes(artefact.name) ? authService.addArtefactToDuck : authService.wearItemToDuck,
                authType,
                animalId,
                artefact.assetId,
                extraFee,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.duck_dressed', {
                duckName: itemName,
            });
        } else if (transactionCode === ModalConfigsFilterActions.POTION && artefact && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.usePotion,
                authType,
                animalId,
                '',
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.duck_potion');
        } else if (transactionCode === ModalConfigsFilterActions.FEED && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.oneTimeUseFeed,
                authType,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.feed_used');
        } else if (transactionCode === ModalConfigsFilterActions.SHAKE && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.startShakeIt,
                authType,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.you_shaked_it', { itemName: artefactTranslation });
        } else if (transactionCode === ModalConfigsFilterActions.STAKE_ITEM && artefact) {
            if (artefact.lockedIn && artefact.name !== 'ART-XSOCK') {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.unstakeItem,
                    authType,
                    artefact.name as ArtefactType,
                    extraFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'portfolio.unstaked_successfully', { itemName: artefactTranslation });
            } else {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeItem,
                    authType,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'portfolio.stake_sucessfully', { itemName: artefactTranslation });
            }
        } else if (transactionCode === ModalConfigsFilterActions.REDEEM_MUTARIUM && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.redeemMutuarium,
                authType,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();

            showSuccessMessage(t, 'portfolio.mutarium_activated');
        } else if (transactionCode === ModalConfigsFilterActions.HOUSE && artefact) {
            if (!artefact.lockedIn) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeDuckHouse,
                    authType,
                    artefact.name as ArtefactType,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'portfolio.stake_sucessfully', { itemName: artefactTranslation });
            }
        } else if (transactionCode === ModalConfigsFilterActions.MIRROR && artefact) {
            if (nftType === ANIMAL_PREFIXES.DUCK) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.copyDuck,
                    authType,
                    animalId as ArtefactType,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
            } else {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.copyNFT,
                    authType,
                    animalId as ArtefactType,
                    artefact.assetId,
                    extraFee,
                    nftType as ANIMAL_PREFIXES,
                );
                await waitForTransaction();
            }
            showSuccessMessage(t, 'portfolio.duck_cloned', { duckName: itemName });
        } else if (transactionCode === ModalConfigsFilterActions.IMPORT_MANTLE && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.importMantle,
                authType,
                artefact.mantleId,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.mantle_imported', { duckName: itemName });
        }
    } catch (err) {
        transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
    }
};
