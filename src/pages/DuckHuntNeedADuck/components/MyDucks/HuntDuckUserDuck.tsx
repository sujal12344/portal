import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useNavigate } from 'react-router-dom';

import { DECIMAL } from '$shared/constants';
import type { AssetDetails, WithHuntParams } from '$shared/types';

import HuntDuck from '$/components/Cards/HuntDuck';
import Text from '$/components/common/Text';
import { ROUTES } from '$/constants';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import duckHuntService from '$/services/api/duck-hunt';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';

import st from './MyDucks.module.scss';
import { IDuckDetailsLocked } from '$shared/types/ducks';

interface Props {
    duck: IDuckDetailsLocked & AssetDetails & WithHuntParams;
}

const HuntDuckUserDuck = ({ duck }: Props): JSX.Element => {
    const { authType } = useAuth();
    const navigate = useNavigate();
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
            navigate(ROUTES.HUNT_MAP);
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
