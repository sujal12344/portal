import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import { toEggsInt } from '$shared/domain/amounts';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { getMantleUpgradePrice } from '$/utils/items';
import showError from '$/utils/showError';

type TUpgradeMantle = {
    selectedMantleId: string;
    currentLevel: number;
    selectedLevel: number;
    upgradePrice: number;
};

export type TUseUpgradeMantle = {
    selectedMantleId: string;
    currentLevel: number;
    selectedLevel: number;
    upgradePrice: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    handleUpgradeMantle: () => Promise<any>;
    setUpgradeData: Dispatch<SetStateAction<Partial<TUpgradeMantle>>>;
};

const useUpgradeMantle = (): TUseUpgradeMantle => {
    const { t } = useTranslation('translations');

    const [{ selectedMantleId, currentLevel, selectedLevel, upgradePrice }, setUpgradeData] = useState<TUpgradeMantle>({
        selectedMantleId: '',
        currentLevel: 1,
        selectedLevel: 1,
        upgradePrice: 0,
    });

    const authType = useSelector(authTypeSelector);
    const { discountedPrice, spentCoupons } = useDiscountedPrice(toEggsInt(upgradePrice));

    const handleUpgradeData = useEffectiveCallback((newData) =>
        setUpgradeData((oldData) => ({
            ...oldData,
            ...newData,
        })),
    );

    useEffect(() => {
        handleUpgradeData({
            upgradePrice: getMantleUpgradePrice(currentLevel, selectedLevel),
        });
    }, [currentLevel, selectedLevel, handleUpgradeData]);

    const handleUpgradeMantle = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.upgradeArtefact,
                authType,
                selectedMantleId,
                discountedPrice,
                spentCoupons,
            );

            await waitForTransaction();

            showSuccessMessage(t, 'artefacts.mantle_upgraded');
        } catch (err) {
            showError(err, t);
        }
    });

    return {
        selectedMantleId,
        currentLevel,
        selectedLevel,
        upgradePrice,
        handleUpgradeMantle,
        setUpgradeData: handleUpgradeData,
    };
};

export default useUpgradeMantle;
