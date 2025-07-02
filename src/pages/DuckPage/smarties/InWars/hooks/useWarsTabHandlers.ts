import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { authTypeSelector } from '$/store/selectors';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import showError from '$/utils/showError';
import { duckPageRefetchAtom } from '$/pages/DuckPage/config';
import { useSetRecoilState } from 'recoil';

const useWarsTabHandlers = (): { handleUnstake: () => void } => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation('AnimalPage');
    const { data: { assetId } = {}, refetch } = useDuckDetailsV2(nftId || '');
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleUnstake = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.takeOffArtefact,
                authType,
                assetId,
                extraFee,
            );

            await waitForTransaction();
            setTs(Date.now());
            await refetch();
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleUnstake };
};

export default useWarsTabHandlers;
