import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useCanineHatchPrice from '$/hooks/prices/useCanineHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { hatchPageRefetchAtom } from '$/pages/HatchPage/smarties/atoms';
import { useSetRecoilState } from 'recoil';

interface PageData {
    buyCanine: (couponAssetId?: string) => void;
}

const usePageData = (): PageData => {
    const { t } = useTranslation('HatchPage');

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const canineHatchPrice = useCanineHatchPrice();
    const setClaimedNftsId = useSetRecoilState(hatchPageRefetchAtom);

    const buyCanine = useEffectiveCallback(async (couponAssetId?: string) => {
        if (canineHatchPrice == null) {
            showErrorMessage(t, `Baby canine price doesn't found`);
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                canineHatchPrice * 1500000 + 1500000,
                extraFee,
                ANIMAL_PREFIXES.CANI,
                couponAssetId,
            );
            const { tx } = await waitForTransaction();
            setClaimedNftsId(tx);
            showSuccessMessage(t, 'hatch_canine.hatch_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return {
        buyCanine,
    };
};

export default usePageData;
