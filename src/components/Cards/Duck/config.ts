import { SyntheticEvent, ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { Worlds } from '$shared/enums';
import { RentalDuckStatus } from '$shared/types/marketplaces';

import { checkTooLittleToClaim } from '$/utils/ducks';

interface IGetButtonText {
    onSale?: boolean;
    onFarming?: boolean;
    onFarmingVegg?: boolean;
    inWars?: boolean;
    world?: Worlds;
    claim: number;
    buttonText?: ReactNode;
    t: TFunction;
    inRental?: boolean;
    status?: RentalDuckStatus;
}

export const getButtonText = (data: IGetButtonText): ReactNode => {
    const { onSale, onFarming, inWars, world, claim, buttonText = '', t, inRental, status = '', onFarmingVegg } = data;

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

        case world === Worlds.Metarace: {
            return t('portfolio.cards.in_metarace');
        }

        case world === Worlds.Hunt: {
            return t('portfolio.cards.in_hunt');
        }

        case onFarming: {
            if (checkTooLittleToClaim(claim)) {
                return t('portfolio.cards.on_farming');
            }

            return t('portfolio.cards.claim', { claim: claim.toFixed(4) });
        }

        case onFarmingVegg: {
            if (checkTooLittleToClaim(claim)) {
                return t('portfolio.cards.on_farming_vegg');
            }

            return t('portfolio.cards.claim_vegg', { claim: (claim / 1e6).toFixed(4) });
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
    onClick?: (...args: any[]) => void;
}

export const getButtonDisabled = (data: IGetButtonDisabled): boolean => {
    const { disabled, withoutLink, toClaim, onFarming, onClick, onFarmingVegg } = data;

    if (disabled || (withoutLink && !onClick)) {
        return true;
    }

    if (toClaim) {
        return Boolean((onFarming || onFarmingVegg) && parseFloat((Math.floor(toClaim) / 100).toFixed(4)) <= 0);
    }

    return false;
};

interface IGetOnClick {
    onFarming?: boolean;
    claim: number;
    onFarmingVegg?: boolean;
    onClick?: (event: SyntheticEvent) => void;
}

export const getOnClick = (data: IGetOnClick): ((event: SyntheticEvent) => void) | undefined => {
    const { onFarming, claim, onClick, onFarmingVegg } = data;

    if (onFarming || onFarmingVegg) {
        return checkTooLittleToClaim(claim) ? undefined : onClick;
    }

    return onClick;
};
