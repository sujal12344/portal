import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEagleHatchPrice from '$/hooks/prices/useEagleHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { hatchPageRefetchAtom } from '$/pages/HatchPage/smarties/atoms';
import { useSetRecoilState } from 'recoil';

interface PageData {
    buyEagle: (couponAssetId?: string) => void;
}

const usePageData = (): PageData => {
    const { t } = useTranslation('HatchPage');

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const eagleHatchPrice = useEagleHatchPrice();
    const setClaimedNftsId = useSetRecoilState(hatchPageRefetchAtom);

    const buyEagle = useEffectiveCallback(async (couponAssetId?: string) => {
        if (eagleHatchPrice == null) {
            showErrorMessage(t, `Baby eagle price doesn't found`);
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                eagleHatchPrice,
                extraFee,
                ANIMAL_PREFIXES.EAGL,
                couponAssetId,
            );
            const { tx } = await waitForTransaction();
            setClaimedNftsId(tx);
            showSuccessMessage(t, 'hatch_eagle.hatch_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return {
        buyEagle,
    };
};

export default usePageData;
