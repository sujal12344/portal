import React, { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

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

import { useSelectedTurtles } from '../../hooks';

interface Props {
    updatePageData: () => void;
}
const BreedButton: FC<Props> = ({ updatePageData }): JSX.Element => {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    // const breedingPrice = useBreedingPrice();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(
        turtlesForBreedingQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
        couponsQueryKey(userAddress),
    );
    const turtleIncubationPrice = useTurtleIncubationPrice();
    const [firstTurtle, secondTurtle] = useSelectedTurtles();
    const disabled = isLoading || !firstTurtle || !secondTurtle;

    const breed = useEffectiveCallback(async () => {
        if (!firstTurtle?.assetId || !secondTurtle?.assetId || turtleIncubationPrice == null) {
            return;
        }

        try {
            setIsLoading(true);
            console.log(turtleIncubationPrice);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.breedTurtles,
                authType,
                firstTurtle.assetId,
                secondTurtle.assetId,
                turtleIncubationPrice,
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
        <Button color={disabled ? 'secondary' : 'default'} size="medium" fluid disabled={disabled} onClick={breed}>
            {isLoading ? <Spinner /> : <Trans i18nKey="turtles_breeding.breed_button.title" />}
        </Button>
    );
};

export default BreedButton;
