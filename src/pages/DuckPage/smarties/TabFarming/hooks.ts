import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

import { ROUTES } from '$/constants';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { PerchContext, usePerchPrice } from '$/hooks/items/UsePerches';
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
import { AnimalCalls, AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

const useFarmingHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const { data, data: { assetId, name } = {} } = useDuckDetailsV2(nftId || '');
    const { data: perchPriceInfo } = usePerchPrice();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { perchColorLetter } = useContext(PerchContext);

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeNftFarming,
                authType,
                assetId || '',
                perchColorLetter,
                false,
                false,
                extraFee,
            );

            await waitForTransaction();
            setTs(Date.now());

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
        if (perchPriceInfo?.perchPriceForUser == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyPerch,
                authType,
                perchColorLetter,
                perchPriceInfo.perchPriceForUser as integer,
                extraFee,
            );

            await waitForTransaction();
            await handleSend();

            const stakeItem = AnimalCalls[AnimalType.DUCKS].stakeItem;
            showSuccessMessage(t, 'farming_tab.stakeItem_bought', {
                stakeItem: t(`stake_items.${singularize(stakeItem, true)}`, { ns: 'translations' }).toLowerCase(),
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
