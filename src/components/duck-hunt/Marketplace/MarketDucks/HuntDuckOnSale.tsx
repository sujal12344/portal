import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router-dom';

import { roundAmount } from '$shared/domain/amounts';
import DECIMALS from '$shared/domain/decimals';
import type { ICachedMarketplaceDuck } from '$shared/types';
import { AnimalType } from '$shared/types/animals';

import HuntDuck from '$/components/Cards/HuntDuck';
import { ROUTES } from '$/constants';
import { useEggBalance } from '$/hooks/balances/useBalance';
import { useEggPrice } from '$/hooks/exchangers/prices';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { formatCurrency, showErrorMessage, showSuccessMessage } from '$/services/utils';

interface Props {
    duck: ICachedMarketplaceDuck;
    className?: string;
    disabled?: boolean;
}

const HuntDuckOnSale = ({ duck, disabled, className }: Props): JSX.Element => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { data: eggBalance = 0 } = useEggBalance();
    const { data: eggPrice = 0 } = useEggPrice();
    const { authType } = useAuth();

    const { instantPrice, auctionId } = duck.auction;

    const amount = useMemo(() => roundAmount(instantPrice / DECIMALS['EGG'], 'EGG'), [instantPrice]);
    const path = useMemo(() => generatePath(ROUTES.HUNT_DUCK, { nftId: duck.assetId }), [duck.assetId]);
    const price = useMemo(
        () => ({
            amount,
            cryptoType: 'EGG',
            inDollars: formatCurrency(amount * eggPrice),
        }),
        [amount, eggPrice],
    );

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
            showSuccessMessage(t, 'duckpage.auction.bought_instantly');

            navigate(ROUTES.HUNT_NEED_DUCK_MY_DUCKS);
        } catch (e) {
            const error = e as Error;
            showErrorMessage(t, error.message, e);
        }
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
        <HuntDuck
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
            price={price}
        />
    );
};

export default HuntDuckOnSale;
