import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';

import { ROUTES } from '$/constants';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { VPerchContext } from '$/hooks/items/useVPerches';
import { useVPerchPrice } from '$/hooks/items/useVPerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';
import { useRouteParams } from '$/hooks/react-router';

const useVeggFarmingHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useRouteParams();
    const { t } = useTranslation(['AnimalPage', 'PortfolioPage'], { nsMode: 'fallback' });
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const { data, data: { assetId, name } = {} } = useDuckDetailsV2(nftId || '');
    const { data: vPerchPriceInfo } = useVPerchPrice();
    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { perchColorLetter } = useContext(VPerchContext);

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeNftVFarming,
                authType,
                assetId || '',
                perchColorLetter,
                extraFee,
            );

            await waitForTransaction();
            setTs(Date.now());
            await queryClient.invalidateQueries({ queryKey: ['duck-details', nftId] });

            if (isDuck) {
                navigate(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
            } else {
                navigate(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));
            }
            showSuccessMessage(t, 'farming_tab.sent_to_farming', { animalName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (!vPerchPriceInfo?.vPerchPriceForUser) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyVPerch,
                authType,
                perchColorLetter,
                vPerchPriceInfo.vPerchPriceForUser as integer,
                extraFee,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'farming_tab.stakeItem_bought', {
                stakeItem: t('vperch.name', { ns: 'translations' }),
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useVeggFarmingHandlers;
