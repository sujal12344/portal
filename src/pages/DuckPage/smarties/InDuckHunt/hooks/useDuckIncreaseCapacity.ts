import debounce from 'lodash.debounce';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

import { DUCK_INCREASE_CAPACITY_LIMIT } from '$shared/constants';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';
import useRangeWithInput, { UseRangeWithInputReturnType } from '$/hooks/useRangeWithInput';
import duckHuntService from '$/services/api/duck-hunt';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';

interface UseDuckIncreaseCapacity extends UseRangeWithInputReturnType {
    calculateIncreaseEggsCapacity: (oldEggs: integer, newEggs: integer) => Promise<integer>;
    capacity: number;
    submit: () => void;
    paymentAmount: number;
    eggsSaved: number;
    loading: boolean;
}

const useDuckIncreaseCapacity = ({
    currentCapacity,
    initialTotalCapacity,
    duckId,
    setIsOpen,
}: {
    currentCapacity: number;
    initialTotalCapacity: number;
    duckId: string;
    setIsOpen: (isOpen: boolean) => void;
}): UseDuckIncreaseCapacity => {
    const { t } = useTranslation('AnimalPage');

    const [capacity, setCapacity] = useState(currentCapacity + 1);
    const [paymentAmount, setPaymentAmount] = useState<integer>(0 as integer);
    const { discountedPrice, spentCoupons } = useDiscountedPrice(paymentAmount);
    const [loading, setLoading] = useState(false);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const location = useLocation();
    const { checkTaskCompletion } = useTaskCompletionCheck();
    const [currentPath, setCurrentPath] = useState('');
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    useEffect(() => {
        setCurrentPath(location.pathname);
    }, [location.pathname]);
    const calculateIncreaseEggsCapacity = useEffectiveCallback(
        async (oldEggs: integer, newEggs: integer): Promise<integer> => {
            setLoading(false);

            if (!Number.isInteger(newEggs)) {
                return discountedPrice;
            }

            if (newEggs <= 0) {
                setPaymentAmount(0 as integer);
                return 0 as integer;
            }

            const amount = await duckHuntService.calculateDiffEggs({ oldEggs, newEggs });
            setPaymentAmount(amount);
            return amount;
        },
    );

    const debouncedCalculateIncreaseEggsCapacity = useMemo(
        () => debounce(calculateIncreaseEggsCapacity, 500),
        [calculateIncreaseEggsCapacity],
    );

    // Stop the invocation of the debounced function
    // // after unmounting
    useEffect(
        () => () => {
            debouncedCalculateIncreaseEggsCapacity.cancel();
        },
        [debouncedCalculateIncreaseEggsCapacity],
    );

    useEffect(() => {
        calculateIncreaseEggsCapacity(
            (currentCapacity - initialTotalCapacity) as integer,
            (currentCapacity - initialTotalCapacity + 1) as integer,
        );
    }, [initialTotalCapacity, currentCapacity, calculateIncreaseEggsCapacity]);

    const rangeInput = useRangeWithInput((e) => {
        setLoading(true);
        const newValue = parseFloat(e.currentTarget.value);
        const value =
            Number.isNaN(newValue) || newValue > DUCK_INCREASE_CAPACITY_LIMIT + currentCapacity
                ? currentCapacity + 1
                : newValue;

        setCapacity(value);
        debouncedCalculateIncreaseEggsCapacity(currentCapacity - initialTotalCapacity, value - initialTotalCapacity);
    });
    const pattern = '^/duck/[^/]+/hunt$';
    const regexPattern = new RegExp(pattern);
    const resultRegexPatttern = regexPattern.test(currentPath);
    const authType = useSelector(authTypeSelector);
    const serviceAdd = resultRegexPatttern ? authService.addCapacityToDuck : authService.addCapacityToDuckInHunt;
    const submit = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                serviceAdd,
                authType,
                duckId,
                capacity - currentCapacity,
                discountedPrice,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'main_tab.in_duck_hunt.modal.capacity_increased');

            // Check for task completion (RECHARGE task)
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[useDuckIncreaseCapacity] Failed to check task completion:', error);
            }

            closeModal();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
            setIsOpen(true);
        }
    });

    return {
        calculateIncreaseEggsCapacity,
        ...rangeInput,
        capacity,
        submit,
        paymentAmount: discountedPrice,
        eggsSaved: spentCoupons,
        loading,
    };
};

export default useDuckIncreaseCapacity;
