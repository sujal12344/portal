import React, { useState } from 'react';
import { useSetRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { userEGGBalanceQueryKey } from '$/hooks/balances';
import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import babyDuckService from '$/services/api/baby-duck';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useBreedingPrice, { useBreedingPriceSpentCoupons } from '$/hooks/prices/useBreedingPrice';

import { useSelectedDucks } from '../../hooks';
import { bornDucklingAtom } from '../../states';
import styles from './styles.module.scss';

const BreedButton = (): JSX.Element => {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const setBornDuckling = useSetRecoilState(bornDucklingAtom);
    const { authType, userAddress } = useAuth();
    const breedingPrice = useBreedingPrice();
    const breedingSpentCouponsVal = useBreedingPriceSpentCoupons();
    const breedingSpentCoupons = toEggs(breedingSpentCouponsVal as integer);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(
        ducksForBreedingQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
        couponsQueryKey(userAddress),
    );
    const [firstDuck, secondDuck] = useSelectedDucks();
    const disabled = isLoading || !firstDuck || !secondDuck;

    const breed = useEffectiveCallback(async () => {
        if (!firstDuck?.assetId || !secondDuck?.assetId || breedingPrice == null) {
            return;
        }

        try {
            setIsLoading(true);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.breedDucks,
                authType,
                firstDuck.assetId,
                secondDuck.assetId,
                breedingPrice,
                extraFee,
            );

            const { fetchDetails } = await waitForTransaction();
            showSuccessMessage(t, 'Bred successfully!');
            await invalidateQueryCache();
            const transactionDetails = await fetchDetails();
            const { assetId } =
                transactionDetails?.assetUpdates.find(({ after }) => after?.name === 'BABY-11111111-HZ')?.after ?? {};
            const duckling = assetId ? await babyDuckService.fetchBabyDuckDetails(assetId) : null;
            setBornDuckling(duckling);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setIsLoading(false);
    });

    return (
        <Button
            color={disabled ? 'secondary' : 'default'}
            size="medium"
            fluid
            disabled={disabled}
            onClick={breed}
            className={styles.breedButton}
        >
            {isLoading ? <Spinner /> : t('breeding.breed_button.title', { breedingSpentCoupons })}
        </Button>
    );
};

export default BreedButton;
