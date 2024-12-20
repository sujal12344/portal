import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';
import { useRecoilState } from 'recoil';

import { ONE_DAY } from '$shared/constants';

import { ROUTES } from '$/constants';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import duckHuntService from '$/services/api/duck-hunt';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import showError from '$/utils/showError';

import { useImageCacheReset } from '../../../hooks';
import { rentDurationAtom, rentRatioAtom } from '../state';

const useDuckRentHandlers = (): {
    handleSend: () => void;
    handleBuyAndSend: () => void;
    setLockTime: (number: number) => void;
    setRatio: (number: number) => void;
    loading: boolean;
} => {
    const [lockTime, setLockTime] = useRecoilState(rentDurationAtom);
    const [ratio, setRatio] = useRecoilState(rentRatioAtom);
    const history = useHistory();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();
    const [loading, setLoading] = useState(false);

    const { data: { assetId, name } = { assetId: '' } } = useDuckDetailsV2(nftId);

    const authType = useSelector(authTypeSelector);

    const handleSend = useEffectiveCallback(async () => {
        try {
            setLoading(true);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.lockDuckForRent,
                authType,
                assetId,
                lockTime * ONE_DAY,
                ratio,
            );

            await waitForTransaction();

            imageCacheReset();
            await queryClient.invalidateQueries(['duck-details', nftId]);

            history.replace(generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
            showSuccessMessage(t, 'duckpage.rent_tab.sent_to_rental', { duckName: name });
        } catch (err) {
            showError(err, t);
        } finally {
            setLoading(false);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (glassesPrice == null) {
            handleSend();
            return;
        }

        try {
            setLoading(true);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGlassesAndLockDuckForRent,
                authType,
                assetId,
                lockTime * ONE_DAY,
                ratio,
                glassesPrice,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries(['duck-details', nftId]);
            history.replace(generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));

            showSuccessMessage(t, 'duckpage.rent_tab.sent_to_rental');
        } catch (err) {
            showError(err, t);
        } finally {
            setLoading(false);
        }
    });

    return { handleSend, handleBuyAndSend, setLockTime, setRatio, loading };
};

export default useDuckRentHandlers;
