import { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { ROUTES } from '$/constants';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { TUseUpgradeMantle, useUpgradeMantle } from '$/hooks/items';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { useCollectiveFarm } from '../../hooks';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';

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
    const navigate = useNavigate();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { assetId = '', name } = {} } = useDuckDetailsV2(nftId || '');

    const authType = useSelector(authTypeSelector);
    const setTs = useSetRecoilState(duckPageRefetchAtom);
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
            setTs(Date.now());
            handleChangeFarm();

            navigate(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));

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
