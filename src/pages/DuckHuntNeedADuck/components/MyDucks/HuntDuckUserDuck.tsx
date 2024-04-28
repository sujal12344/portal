import React, { useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { generatePath } from 'react-router';
import { useTranslation } from 'react-i18next';

import type { AssetDetails, WithHuntParams } from '$shared/types';
import { DECIMAL } from '$shared/constants';

import { ROUTES } from '$/constants';
import Text from '$/components/common/Text';
import HuntDuck from '$/components/Cards/HuntDuck';
import { showErrorMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import duckHuntService from '$/services/api/duck-hunt';
import { authService } from '$/services/authentication';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import st from './MyDucks.module.scss';

interface Props {
    duck: AssetDetails & WithHuntParams;
}

const HuntDuckUserDuck = ({ duck }: Props): JSX.Element => {
    const { authType } = useAuth();
    const history = useHistory();
    const { t } = useTranslation();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');

    const {
        assetId,
        hunt: { dailyLimit, laidEggs, totalCapacity },
    } = duck;

    const path = useMemo(() => generatePath(ROUTES.HUNT_DUCK, { nftId: assetId }), [assetId]);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const clickHandler = useEffectiveCallback(async () => {
        if (glassesPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGlassesAndLockDuckForHunt,
                authType,
                assetId,
                glassesPrice,
                extraFee,
            );

            await waitForTransaction();
            history.push(ROUTES.HUNT_MAP);
        } catch (e) {
            const error = e as Error;
            showErrorMessage(t, error.message, e);
        }
    });

    const glassesPriceText = glassesPrice ? glassesPrice / DECIMAL.SPICE : 0;

    return (
        <HuntDuck
            isAuth
            withoutAuth
            withoutGeneration
            key={assetId}
            params={duck}
            to={path}
            onClick={clickHandler}
            className={st.duck}
            perDay={dailyLimit}
            capacity={`${Math.max(totalCapacity - laidEggs, 0)}/${totalCapacity}`}
            buttonText={<Text size="medium">Send to Duck Hunt for ${glassesPriceText} EGG</Text>}
        />
    );
};

export default HuntDuckUserDuck;
