import React, { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { turtlesForBreedingQueryKey } from '$/hooks/turtle/useTurtlesForBreeding';
// import useBreedingPrice from '$/hooks/prices/useBreedingPrice';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { userEGGBalanceQueryKey } from '$/hooks/balances';
import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useTurtleIncubationPrice from '$/hooks/prices/useTurtleIncubationPrice';
import { usePageData } from '$/pages/HatchTurtlePage/hooks';

import { useSelectedTurtles } from '../../hooks';
import styles from './styles.module.scss';

const BreedButton: FC = (): JSX.Element => {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(
        turtlesForBreedingQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
        couponsQueryKey(userAddress),
    );
    const { updatePageData } = usePageData();
    const turtleIncubationPrice = useTurtleIncubationPrice();
    const [firstTurtle, secondTurtle] = useSelectedTurtles();
    const disabled = isLoading || !firstTurtle || !secondTurtle;

    const breed = useEffectiveCallback(async () => {
        if (!firstTurtle?.assetId || !secondTurtle?.assetId || turtleIncubationPrice == null) {
            return;
        }

        try {
            setIsLoading(true);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.breedTurtles,
                authType,
                firstTurtle.assetId,
                secondTurtle.assetId,
                turtleIncubationPrice as integer,
                extraFee,
            );

            await waitForTransaction();
            await invalidateQueryCache();
            updatePageData();
            showSuccessMessage(t, 'Bred successfully!');

            // TODO: turtles redirect to hatching page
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
            {isLoading ? <Spinner /> : t('turtles_breeding.breed_button.title')}
        </Button>
    );
};

export default BreedButton;
