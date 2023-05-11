import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';
import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '$/hooks/useAuth';
import { showSuccessMessage } from '$/services/utils';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import { useImageCacheReset } from '../../../hooks';

const useDuckHuntHandlers = (): { handleUnlock: () => void; handleRequestUnlock: () => void; loading: boolean } => {
    const { t } = useTranslation();
    const { nftId } = useParams<{ nftId: string }>();
    const { userAddress, requireSignature, publicKey } = useAuth();
    const [loading, setLoading] = useState(false);
    const imageCacheReset = useImageCacheReset();

    const { data: { assetId, world } = {}, refetch } = useDuckDetails(nftId);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const authType = useSelector(authTypeSelector);

    const handleUnlock = useEffectiveCallback(async () => {
        if (!assetId || !world) {
            return;
        }
        setLoading(true);

        const { signature, timestamp } = await duckHuntService.fetchUnstakeDuckSignature({
            duckId: assetId,
            address: userAddress,
        });

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.unlockFromDuckHunt,
                authType,
                assetId,
                signature,
                timestamp,
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            await refetch();
        } catch (err) {
            showError(err, t);
        }
        setLoading(false);
    });

    const handleRequestUnlock = useEffectiveCallback(async () => {
        if (!assetId || !userAddress) {
            return;
        }

        try {
            const { signature, timestamp } = await requireSignature();
            setLoading(true);

            await duckHuntService.requestToUnstakeDuck(
                { duckId: assetId, address: userAddress },
                { publicKey, signature, timestamp },
            );
            await refetch();
            showSuccessMessage(t, 'duckpage.main_tab.in_duck_hunt.request_to_unstake_success');
        } catch (err) {
            showError(err, t);
        }
        setLoading(false);
    });

    return { handleUnlock, handleRequestUnlock, loading };
};

export default useDuckHuntHandlers;
