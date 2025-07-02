import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import { toEggsInt } from '$shared/domain/amounts';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { MAX_SUM, showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { AnimalType } from '$shared/types/animals';

interface Props {
    assetId: assetId;
    disabled: boolean;
    initialPrice: number;
    instantPrice: number;
    comment: string;
    animalType: AnimalType;
    setInitialPriceInvalidState: (state: boolean) => void;
    setInstantPriceInvalidState: (state: boolean) => void;
    onTradeSendStart?: () => void;
    onTradeSendSuccess?: () => void;
    onTradeSendEnd?: () => void;
    isTurtle?: boolean;
}

const validate = ({ initialPrice, instantPrice }: { initialPrice: number; instantPrice: number }) => ({
    initialPriceInvalid: !initialPrice || Number.isNaN(initialPrice) || initialPrice > MAX_SUM,
    instantPriceInvalid: !instantPrice || Number.isNaN(instantPrice) || instantPrice > MAX_SUM,
});

const useInitAuction = ({
    assetId,
    disabled,
    initialPrice,
    instantPrice,
    comment,
    animalType,
    setInitialPriceInvalidState,
    setInstantPriceInvalidState,
    onTradeSendStart,
    onTradeSendSuccess,
    onTradeSendEnd,
}: Props): (() => Promise<void>) => {
    const { t } = useTranslation('AnimalPage');
    const authType = useSelector(authTypeSelector);

    return useEffectiveCallback(async () => {
        if (disabled) {
            return;
        }

        const { initialPriceInvalid, instantPriceInvalid } = validate({ initialPrice, instantPrice });

        if (initialPriceInvalid || instantPriceInvalid) {
            setInitialPriceInvalidState(initialPriceInvalid);
            setInstantPriceInvalidState(instantPriceInvalid);
            return;
        }

        onTradeSendStart?.();

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.initAuction,
                authType,
                assetId,
                {
                    initialPrice: toEggsInt(initialPrice),
                    instantPrice: toEggsInt(instantPrice),
                    comment,
                    animalType,
                },
            );

            await waitForTransaction();

            onTradeSendSuccess?.();
            showSuccessMessage(t, 'auction.started');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        onTradeSendEnd?.();
    });
};

export default useInitAuction;
