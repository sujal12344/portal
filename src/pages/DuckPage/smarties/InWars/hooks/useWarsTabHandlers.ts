import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { authTypeSelector } from '$/store/selectors';

import { useImageCacheReset } from '../../../hooks';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

const useWarsTabHandlers = (): { handleUnstake: () => void } => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { assetId } = {}, refetch } = useDuckDetails(nftId);
    const imageCacheReset = useImageCacheReset();

    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleUnstake = useEffectiveCallback(async () => {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.takeOffArtefact,
            authType,
            assetId,
            extraFee,
        );

        await waitForTransaction();
        imageCacheReset();
        await refetch();
    });

    return { handleUnstake };
};

export default useWarsTabHandlers;
