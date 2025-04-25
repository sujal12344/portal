import { ReactNode, SyntheticEvent } from 'react';
import { TFunction, useTranslation } from 'react-i18next';

import { RentalDuckStatus } from '$shared/types/marketplaces';

import { checkTooLittleToClaim } from '$/utils/ducks';

import { IDuckDetailsV2, IDuckMarketplaceDetails } from '../../../../shared/types/ducks';
import transactionService from '$/services/api/transaction/instance';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ArtefactType } from '$shared/types';

interface IGetButtonText {
    onSale?: boolean;
    onFarming?: boolean;
    onFarmingVegg?: boolean;
    inWars?: boolean;
    claim: number;
    veggClaim: number;
    buttonText?: ReactNode;
    t: TFunction;
    inRental?: boolean;
    inHunt?: boolean;
    status?: RentalDuckStatus;
}

export const getButtonText = (data: IGetButtonText): ReactNode => {
    const {
        onSale,
        inWars,
        claim,
        veggClaim,
        buttonText = '',
        t,
        inRental,
        inHunt,
        status = '',
        onFarmingVegg,
        onFarming,
    } = data;

    switch (true) {
        case Boolean(buttonText): {
            return buttonText;
        }

        case inRental: {
            return t('portfolio.cards.in_rental');
        }

        case status === RentalDuckStatus.RENTED: {
            return t('portfolio.cards.rented');
        }

        case onSale: {
            return t('portfolio.cards.on_sale');
        }

        case inWars: {
            return t('portfolio.cards.in_wars');
        }

        case onFarming: {
            if (checkTooLittleToClaim(claim)) {
                return t('portfolio.cards.on_farming');
            }

            return t('portfolio.cards.claim', { claim: claim.toFixed(4) });
        }

        case inHunt: {
            return t('portfolio.cards.in_hunt');
        }

        // TODO; do some maths in the backend to fix this!

        case onFarmingVegg: {
            if (checkTooLittleToClaim(claim || veggClaim)) {
                return t('portfolio.cards.on_farming_vegg');
            }

            return t('portfolio.cards.claim_vegg', { claim: (veggClaim / 1e8 || claim / 1e6).toFixed(4) });
        }

        default: {
            return t('portfolio.cards.stake');
        }
    }
};

interface IGetButtonDisabled {
    disabled?: boolean;
    onFarming?: boolean;
    onFarmingVegg?: boolean;
    withoutLink?: boolean;
    toClaim?: number;
    veggClaim?: number;
    onClick?: (...args: Array<IDuckMarketplaceDetails & IDuckDetailsV2>) => void;
}

export const getButtonDisabled = (data: IGetButtonDisabled): boolean => {
    const { disabled, withoutLink, toClaim, veggClaim, onClick, onFarmingVegg, onFarming } = data;

    if (disabled || (withoutLink && !onClick)) {
        return true;
    }

    if (toClaim) {
        return Boolean(onFarming && parseFloat((Math.floor(toClaim) / 100).toFixed(4)) <= 0);
    }
    if (veggClaim) {
        return Boolean(onFarmingVegg && parseFloat((Math.floor(veggClaim) / 100).toFixed(4)) <= 0);
    }

    return false;
};

interface IGetOnClick {
    onFarming?: boolean;
    claim: number;
    veggClaim: number;
    onFarmingVegg?: boolean;
    onClick?: (event: SyntheticEvent) => void;
}

export const getOnClick = (data: IGetOnClick): ((event: SyntheticEvent) => void) | undefined => {
    const { claim, veggClaim, onClick, onFarmingVegg, onFarming } = data;

    if (onFarmingVegg || onFarming) {
        return checkTooLittleToClaim(claim || veggClaim) ? undefined : onClick;
    }

    return onClick;
};

interface IGetStakedFooter {
    onFarming?: boolean;
    house: { title: string; value: number; type: string } | null;
    inWars?: boolean;
    assetId: string;
    refetch?: () => void;
}

export const getOnUnstake = (data: IGetStakedFooter): ReactNode => {
    const { onFarming, inWars, refetch, house, assetId } = data;
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const { t } = useTranslation();

    if (onFarming && !house && refetch) {
        return async () => {
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.unstakeNFT,
                    authType,
                    assetId,
                    extraFee,
                );
                await waitForTransaction();
                refetch();
                showSuccessMessage(t, 'common.success');
            } catch (err) {
                transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
            }
        };
    } else if (inWars && refetch) {
        return async () => {
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.takeOffArtefact,
                    authType,
                    assetId,
                    extraFee,
                );
                await waitForTransaction();
                refetch();
                showSuccessMessage(t, 'common.success');
            } catch (err) {
                transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
            }
        };
    } else if (house && refetch) {
        return async () => {
            if (!house) return;
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.unstakeDuckFromHouse,
                    authType,
                    house.type as ArtefactType,
                    assetId,
                    extraFee,
                );
                await waitForTransaction();
                refetch();
                showSuccessMessage(t, 'common.success');
            } catch (err) {
                transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
            }
        };
    }

    return () => {};
};
