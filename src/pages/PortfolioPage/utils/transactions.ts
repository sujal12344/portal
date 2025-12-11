import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { AnimalCalls, AnimalType } from '$shared/types/animals';
import { TFunction } from 'react-i18next';
import { ModalConfigsFilterActions, PortfolioType } from './types';
import { ArtefactType } from '$shared/types';
import { IArtefactV2 } from '$shared/types/items';
import { mutantClaimHandler } from '$/components/Cards/Animal';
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
        const addArtefacts = ['ART-POMP', 'ART-XHAT'];
        if (!transactionCode) throw new Error('No code was sent');
        const artefactName =
            itemName?.toLowerCase().replaceAll('-', '_') ?? artefact?.name.toLowerCase().replaceAll('-', '_');
        const artefactTranslation = t(`${artefactName}.title`, { ns: 'ArtefactsTypes' });

        if (transactionCode === ModalConfigsFilterActions.GLASSES && animalId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.lockDuckForHunt,
                authType,
                animalId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'sent_to_duck_hunt', {
                animalName: itemName,
            });
        } else if (transactionCode === ModalConfigsFilterActions.MANTLE && animalId && artefactId) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.wearMantle,
                authType,
                animalId,
                artefactId,
                extraFee,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'vegg_farming.mantle_boost.success.message');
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

                showSuccessMessage(t, 'farming_tab.sent_to_farming', {
                    animalName: itemName,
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
            showSuccessMessage(t, 'farming_tab.sent_to_farming', {
                animalName: itemName,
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
            showSuccessMessage(t, 'animal_dressed', {
                animalName: itemName,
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
            showSuccessMessage(t, 'duck_potion');
        } else if (transactionCode === ModalConfigsFilterActions.FEED && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.oneTimeUseFeed,
                authType,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'feed_used');
        } else if (transactionCode === ModalConfigsFilterActions.SHAKE && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.startShakeIt,
                authType,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'you_shaked_it', { itemName: artefactTranslation });
        } else if (transactionCode === ModalConfigsFilterActions.STAKE_ITEM && artefact) {
            if (artefact.lockedIn && artefact.name !== 'ART-XSOCK') {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.unstakeItem,
                    authType,
                    artefact.name as ArtefactType,
                    extraFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'unstaked_successfully', { itemName: artefactTranslation });
            } else {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.stakeItem,
                    authType,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'stake_sucessfully', { itemName: artefactTranslation });
            }
        } else if (transactionCode === ModalConfigsFilterActions.REDEEM_MUTARIUM && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.redeemMutuarium,
                authType,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();

            showSuccessMessage(t, 'mutarium_activated');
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
                showSuccessMessage(t, 'stake_sucessfully', { itemName: artefactTranslation });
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
            showSuccessMessage(t, 'animal_cloned', { animalName: itemName });
        } else if (transactionCode === ModalConfigsFilterActions.IMPORT_MANTLE && artefact) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.importMantle,
                authType,
                artefact.mantleId,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'mantle_imported', { animalName: itemName });
        }
    } catch (err) {
        transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
    }
};

export const onClaimAnimal = async (animal, nftType: PortfolioType, authType, t, extraFee, tab) => {
    const animalType = nftType as AnimalType;
    const asset = AnimalCalls[animalType].farmingAsset;
    const canClaimDefault = Object.values(AnimalType).includes(animalType) && animal?.farmingParams;
    const canClaimMutant = canClaimDefault && mutantClaimHandler(animal.onFarming, animal?.farmingParams);
    if ((canClaimDefault && animal.farmingParams?.toClaim > 0) || canClaimMutant) {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.animalFarmingClaim,
            authType,
            extraFee,
            animal,
            tab === 'on-farming-vegg' ? undefined : animalType,
        );
        await waitForTransaction();
        showSuccessMessage(t, 'successfully_claimed_asset', { asset });
    } else if (animalType === AnimalType.DUCKS && animal?.veggFarmingParams && animal.veggFarmingParams?.toClaim > 0) {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.farmingVeggClaim,
            authType,
            animal.assetId,
            extraFee,
        );

        await waitForTransaction();
        showSuccessMessage(t, 'successfully_claimed_asset', { asset: 'vEGG' });
    }
};
