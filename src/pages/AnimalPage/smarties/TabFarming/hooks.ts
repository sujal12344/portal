import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { AnimalCalls, AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import { StakingItemContext, useStakingItemPrice } from '$/hooks/items/UseStakingItem';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { OracleData } from '$shared/services/oracle';

const useFarmingHandlers = (animalType: AnimalType): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const animalName = animalType.toLowerCase();
    const { data, data: { assetId, name } = {} } = useAnimalDetailsV2(nftId || '', animalType);
    const { data: price } = useOracleStaticValue(`${animalName}PerchFee` as keyof OracleData);
    const { data: stakingItemPrice } = useStakingItemPrice(Number(price));
    const { stakingItemColorLetter } = useContext(StakingItemContext);

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeAnimalNFT,
                authType,
                assetId,
                extraFee,
                animalType,
                stakingItemColorLetter,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries([`${animalType.toLowerCase()}-details`, nftId]);

            navigate(getUrl(ROUTES[animalType], { nftId, tab: ETurtleTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.sent_to_farming', { turtleName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (stakingItemPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyAnimalPerch,
                authType,
                stakingItemColorLetter,
                stakingItemPrice,
                extraFee,
                animalType,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'portfolio.stakeItem_bought', {
                stakingItem: t(`stake_items.${AnimalCalls[animalType].stakeItem}`),
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
