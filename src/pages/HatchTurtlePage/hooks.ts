import { useTranslation } from 'react-i18next';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useTurtleHatchPrice from '$/hooks/prices/useTurtleHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useSetRecoilState } from 'recoil';
import { hatchPageRefetchAtom } from '../HatchPage/smarties/atoms';

interface PageData {
    buyTurtle: () => void;
}

export const usePageData = (): PageData => {
    const { t } = useTranslation('HatchPage');
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const turtleHatchPrice = useTurtleHatchPrice();
    const setClaimedNftsId = useSetRecoilState(hatchPageRefetchAtom);

    const buyTurtle = useEffectiveCallback(async () => {
        if (turtleHatchPrice == null) {
            showErrorMessage(t, `Turtleling's price doesn't found`);
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisTurtle,
                authType,
                turtleHatchPrice * 1500000 + 1500000,
                extraFee,
            );
            const { tx } = await waitForTransaction();
            setClaimedNftsId(tx);
            showSuccessMessage(t, 'hatch_turtle.hatch_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return { buyTurtle };
};
