import { useTranslation } from 'react-i18next';

import { IDuckDetailsLocked } from '$shared/types/ducks';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import ducksService from '$/services/api/ducks';
import { duckPageRefetchAtom } from '$/pages/DuckPage/config';
import { useSetRecoilState } from 'recoil';
import { capitalize } from '$shared/utils';

const useInvokeUnstake = (duckId: duckId) => {
    const { authType } = useAuth();
    const { data: duck } = useDuckDetailsV2(duckId);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { locks = [] } = duck as IDuckDetailsLocked;
    const house = ducksService.getDuckHouseByLock(locks);
    return useEffectiveCallback(async () => {
        if (!duck) {
            return;
        }
        if (house?.title) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.unstakeDuckFromHouse,
                authType,
                house.type,
                duck.assetId,
                extraFee,
            );
            await waitForTransaction();
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeNFT,
            authType,
            duck.assetId,
            extraFee,
        );

        await waitForTransaction();
    });
};

const useOnFarmingHandlers = (): (() => Promise<void>) => {
    const { nftId } = useRouteParams();
    const { t } = useTranslation('AnimalPage');
    const invokeUnstake = useInvokeUnstake(nftId);
    const setTs = useSetRecoilState(duckPageRefetchAtom);

    const capitalizedAnimalType = capitalize(t(`animals.ducks`, { ns: 'translations' }));

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            setTs(Date.now());
            showSuccessMessage(t, `main_tab.on_farming.removed_from_farming`, {
                animalType: capitalizedAnimalType,
            });
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
