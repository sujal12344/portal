import { Dispatch, SetStateAction } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useUpgradeMantle, TUseUpgradeMantle } from '$/hooks/items';
import { showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { authTypeSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import { useCollectiveFarm, useImageCacheReset } from '../../hooks';

type TUseWars = {
    currentFarm: CollectiveFarmBalance | undefined;
    selectedLevel: number;
    selectedMantleId: string;
    upgradePrice: number;
    handleSendAtWars: () => void;
    setCurrentFarm: (newFarm: CollectiveFarmBalance) => void;
    setUpgradeData: Dispatch<SetStateAction<Partial<TUseUpgradeMantle>>>;
};

const useWars = (): TUseWars => {
    const history = useHistory();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { assetId = '', name } = {} } = useDuckDetails(nftId);

    const authType = useSelector(authTypeSelector);
    const imageCacheReset = useImageCacheReset();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { currentFarm, setCurrentFarm, handleChangeFarm } = useCollectiveFarm();

    const { selectedLevel, upgradePrice, selectedMantleId, setUpgradeData, handleUpgradeMantle } = useUpgradeMantle();

    const handleSendAtWars = useEffectiveCallback(async () => {
        try {
            if (upgradePrice) {
                await handleUpgradeMantle();
            }

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.putOnArtefact,
                authType,
                assetId,
                selectedMantleId,
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            handleChangeFarm();

            history.push(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.sent_to_wars', { duckName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    return {
        currentFarm,
        selectedLevel,
        upgradePrice,
        selectedMantleId,
        handleSendAtWars,
        setCurrentFarm,
        setUpgradeData,
    };
};

export default useWars;
