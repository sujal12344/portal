import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useBullHatchPrice from '$/hooks/prices/useBullHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { hatchPageRefetchAtom } from '$/pages/HatchPage/smarties/atoms';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useSetRecoilState } from 'recoil';

interface PageData {
    buyBull: (couponAssetId?: string) => void;
}

const usePageData = (): PageData => {
    const { t } = useTranslation('HatchPage');

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const bullHatchPrice = useBullHatchPrice();
    const setClaimedNftsId = useSetRecoilState(hatchPageRefetchAtom);

    const buyBull = useEffectiveCallback(async (couponAssetId?: string) => {
        if (bullHatchPrice == null) {
            showErrorMessage(t, `Baby bull price doesn't found`);
            return;
        }
        console.log('Bull Hatch Price:', bullHatchPrice);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                bullHatchPrice * 1500000 * 110,
                extraFee,
                ANIMAL_PREFIXES.BULL,
                couponAssetId,
            );
            const { tx } = await waitForTransaction();
            setClaimedNftsId(tx);
            showSuccessMessage(t, 'hatch_bull.hatch_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return {
        buyBull,
    };
};

export default usePageData;
