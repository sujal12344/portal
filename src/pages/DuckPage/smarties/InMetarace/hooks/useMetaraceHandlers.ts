import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import { useImageCacheReset } from '../../../hooks';

const useMetaraceHandlers = (): { handleUnlock: () => void } => {
    const { t } = useTranslation();
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { assetId, world } = {}, refetch } = useDuckDetails(nftId);

    const authType = useSelector(authTypeSelector);
    const imageCacheReset = useImageCacheReset();

    const handleUnlock = useEffectiveCallback(async () => {
        if (!assetId || !world) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.unlockFromGame,
                authType,
                assetId,
                world,
            );

            await waitForTransaction();
            imageCacheReset();
            await refetch();
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleUnlock };
};

export default useMetaraceHandlers;
