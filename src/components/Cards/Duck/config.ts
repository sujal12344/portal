import { SyntheticEvent, ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { Worlds } from '$shared/enums';
import { RentalDuckStatus } from '$shared/types/marketplaces';

import { checkTooLittleToClaim } from '$/utils/ducks';

interface IGetButtonText {
    onSale?: boolean;
    onFarming?: boolean;
    inWars?: boolean;
    world?: Worlds;
    claim: number;
    buttonText?: ReactNode;
    t: TFunction;
    inRental?: boolean;
    status?: RentalDuckStatus;
}

export const getButtonText = (data: IGetButtonText): ReactNode => {
    const { onSale, onFarming, inWars, world, claim, buttonText = '', t, inRental, status = '' } = data;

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

        case world === Worlds.Duckcraft: {
            return t('portfolio.cards.in_duckcraft');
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

        default: {
            return t('portfolio.cards.stake');
        }
    }
};

interface IGetButtonDisabled {
    disabled?: boolean;
    onFarming?: boolean;
    withoutLink?: boolean;
    toClaim?: number;
    onClick?: (...args: any[]) => void;
}

export const getButtonDisabled = (data: IGetButtonDisabled): boolean => {
    const { disabled, withoutLink, toClaim, onFarming, onClick } = data;

    if (disabled || (withoutLink && !onClick)) {
        return true;
    }

    if (toClaim) {
        return Boolean(onFarming && parseFloat((Math.floor(toClaim) / 100).toFixed(4)) <= 0);
    }

    return false;
};

interface IGetOnClick {
    onFarming?: boolean;
    claim: number;
    onClick?: (event: SyntheticEvent) => void;
}

export const getOnClick = (data: IGetOnClick): ((event: SyntheticEvent) => void) | undefined => {
    const { onFarming, claim, onClick } = data;

    if (onFarming) {
        return checkTooLittleToClaim(claim) ? undefined : onClick;
    }

    return onClick;
};
