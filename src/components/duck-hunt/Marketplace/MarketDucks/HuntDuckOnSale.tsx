import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useLocation, useNavigate } from 'react-router-dom';

import { roundAmount } from '$shared/domain/amounts';
import DECIMALS from '$shared/domain/decimals';
import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { useEggBalance } from '$/hooks/balances/useBalance';
import { useEggPrice } from '$/hooks/exchangers/prices';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';
import MarketplaceDuck from '$/components/Cards/DuckMarketplace/DuckMarketplace';
import getFooterConfig from '$/pages/Marketplace/smarties/TabOffers/config';

interface Props {
    duck: ICachedMarketplaceDuckV2;
    className?: string;
    disabled?: boolean;
}

const HuntDuckOnSale = ({ duck, disabled, className }: Props): JSX.Element => {
    const navigate = useNavigate();
    const { t } = useTranslation('MarketplacePage');
    const location = useLocation();
    const { data: eggBalance = 0 } = useEggBalance();
    const { data: eggPrice = 0 } = useEggPrice();
    const { authType, userAddress } = useAuth();

    const { instantPrice, auctionId } = duck.auction;
    const path = useMemo(() => generatePath(ROUTES.HUNT_DUCK, { nftId: duck.assetId }), [duck.assetId]);

    const handleBuy = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.instantBuy,
                authType,
                auctionId,
                duck.assetId,
                instantPrice,
                true,
                AnimalType.DUCKS,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'auction.bought_instantly');

            navigate(ROUTES.HUNT_NEED_DUCK_MY_DUCKS);
        } catch (e) {
            const error = e as Error;
            showErrorMessage(t, error.message, e);
        }
    });

    const footer = getFooterConfig({
        isArtefact: false,
        item: duck,
        owner: duck.owner,
        address: userAddress,
        dealType: 'instant',
        eggPrice,
        history: location.state?.history || [],
        wavesPrice: undefined,
        animalType: AnimalType.DUCKS,
        handleInstantBuy: handleBuy,
    });

    const handleClick = useEffectiveCallback(async () => {
        if (instantPrice > eggBalance) {
            navigate(ROUTES.HUNT_GET_EGG, {
                state: {
                    missingEggs: roundAmount((instantPrice - eggBalance) / DECIMALS.EGG, 'EGG'),
                },
            });
        } else {
            await handleBuy();
        }
    });

    return (
        <MarketplaceDuck
            isAuth
            withoutAuth
            withoutGeneration
            className={className}
            key={duck.assetId}
            disabled={disabled}
            params={duck}
            to={path}
            onClick={handleClick}
            buttonSize="big"
            footer={footer}
        />
    );
};

export default HuntDuckOnSale;
