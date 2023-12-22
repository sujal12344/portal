import { useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import debounce from 'lodash.debounce';
import { useLocation } from 'react-router-dom';

import { DUCK_INCREASE_CAPACITY_LIMIT } from '$shared/constants';
import { toEggsInt } from '$shared/domain/amounts';

import duckHuntService from '$/services/api/duck-hunt';
import { authTypeSelector } from '$/store/selectors';
import useRangeWithInput, { UseRangeWithInputReturnType } from '$/hooks/useRangeWithInput';
import { authService } from '$/services/authentication';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { duckDetailsQueryKey } from '$/hooks/duck';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

interface UseDuckIncreaseCapacity extends UseRangeWithInputReturnType {
    calculateIncreaseEggsCapacity: (oldEggs: integer, newEggs: integer) => Promise<integer>;
    capacity: number;
    submit: () => void;
    paymentAmount: number;
    spentCoupons: integer;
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
    const { t } = useTranslation();

    const [capacity, setCapacity] = useState(currentCapacity + 1);
    const [paymentAmount, setPaymentAmount] = useState<integer>(0 as integer);
    const { discountedPrice, spentCoupons } = useDiscountedPrice(paymentAmount);
    const discountedPaymentAmount = toEggsInt(discountedPrice);
    const spentCouponsPaymentAmount = spentCoupons;
    const [loading, setLoading] = useState(false);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const location = useLocation();
    const [currentPath, setCurrentPath] = useState('');
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    useEffect(() => {
        setCurrentPath(location.pathname);
    }, [location.pathname]);
    const calculateIncreaseEggsCapacity = useEffectiveCallback(
        async (oldEggs: integer, newEggs: integer): Promise<integer> => {
            setLoading(false);

            if (!Number.isInteger(newEggs)) {
                return discountedPaymentAmount;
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
    const invalidateQueryCache = useInvalidateQueryCache(duckDetailsQueryKey(duckId));
    const submit = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                serviceAdd,
                authType,
                duckId,
                capacity - currentCapacity,
                discountedPaymentAmount,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'duckpage.main_tab.in_duck_hunt.modal.capacity_increased');
            closeModal();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
            setIsOpen(true);
        }
    });
    // console.log('OLD', rangeInput);
    return {
        calculateIncreaseEggsCapacity,
        ...rangeInput,
        capacity,
        submit,
        paymentAmount: discountedPaymentAmount,
        spentCoupons: spentCouponsPaymentAmount,
        loading,
    };
};

export default useDuckIncreaseCapacity;
