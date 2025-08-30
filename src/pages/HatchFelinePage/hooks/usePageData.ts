import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useFelineHatchPrice from '$/hooks/prices/useFelineHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { hatchPageRefetchAtom } from '$/pages/HatchPage/smarties/atoms';
import { useSetRecoilState } from 'recoil';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

interface PageData {
    buyFeline: (couponAssetId?: string) => void;
}

const usePageData = (): PageData => {
    const { t } = useTranslation('HatchPage');
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const felineHatchPrice = useFelineHatchPrice();
    const setClaimedNftsId = useSetRecoilState(hatchPageRefetchAtom);

    const buyFeline = useEffectiveCallback(async (couponAssetId?: string) => {
        if (felineHatchPrice == null) {
            showErrorMessage(t, `Baby feline price doesn't found`);
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                felineHatchPrice * 1500000 + 1500000,
                extraFee,
                ANIMAL_PREFIXES.FELI,
                couponAssetId,
            );
            const { tx } = await waitForTransaction();
            setClaimedNftsId(tx);
            showSuccessMessage(t, 'hatch_feline.hatch_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return { buyFeline };
};

export default usePageData;
