import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { ICachedMarketplaceDuck } from '$shared/types';
import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';

import { ROUTES } from '$/constants';
import { marketplaceOffersQueryKey } from '$/hooks/marketplace-rental';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import duckHuntService from '$/services/api/duck-hunt';
import rentalDucksService from '$/services/api/rental-ducks';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import { getDuckRentFee } from '../utils';

const useDuckRentHandlers = (): {
    handleRent: (duck: ICachedMarketplaceDuckV2) => void;
    handleSendBack: (duckId: string) => void;
    handleClaimBack: (duckId: string) => void;
    isModalOpened: boolean;
    closeModal: () => void;
    onSubmit: () => void;
    rentedDuck: ICachedMarketplaceDuck | null;

    successModalOpened: boolean;
    closeSuccessModal: () => void;
} => {
    const { t } = useTranslation();
    const { isAuth } = useAuth();
    const navigate = useNavigate();

    const [rentedDuck, setRentedDuck] = useState<ICachedMarketplaceDuck | null>(null);
    const [guaranteeModalOpened, setGuaranteeModalOpened] = useState<boolean>(false);
    const authType = useSelector(authTypeSelector);
    const [successModalOpened, setSuccessModalOpened] = useState(false);
    const invalidateQueryCache = useInvalidateQueryCache(marketplaceOffersQueryKey);
    const { depositSteps } = useRentalStaticKeys();
    const closeSuccessModal = useEffectiveCallback(() => {
        setSuccessModalOpened(false);
    });

    const onSubmit = useEffectiveCallback(async () => {
        try {
            if (!rentedDuck) {
                return;
            }
            if (!isAuth) {
                navigate(ROUTES.LOGIN);
                return;
            }
            const { assetId, generation = 'G' } = rentedDuck;
            const fee = getDuckRentFee(depositSteps, generation);

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.rentDuckFromUser,
                authType,
                assetId,
                fee,
            );

            await waitForTransaction();
            setSuccessModalOpened(true);
            invalidateQueryCache();
            showSuccessMessage(t, 'marketplace_rental.rent_duck_success');
        } catch (err) {
            showError(err, t);
        }
    });

    const handleClaimBack = useEffectiveCallback(async (duckId: string) => {
        try {
            if (!duckId) {
                return;
            }
            const debtDuck = await rentalDucksService.getDebtDuck(duckId);
            const itemValue = await duckHuntService.getStatic('accessItemPrice');
            const debt = debtDuck ? itemValue : 0;
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.claimDuckBack,
                authType,
                duckId,
                debt,
            );
            await waitForTransaction();
            invalidateQueryCache();
            showSuccessMessage(t, 'marketplace_rental.claim_duck_buck_success');
        } catch (err) {
            showError(err, t);
        }
    });

    const handleSendBack = useEffectiveCallback(async (duckId: string) => {
        try {
            if (!duckId) {
                return;
            }

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.sendDuckBack,
                authType,
                duckId,
            );
            await waitForTransaction();
            invalidateQueryCache();
            showSuccessMessage(t, 'marketplace_rental.send_duck_buck_success');
        } catch (err) {
            showError(err, t);
        }
    });

    const closeModal = useEffectiveCallback(() => {
        setGuaranteeModalOpened(false);
    });

    const handleRent = useEffectiveCallback((duck) => {
        setRentedDuck(duck);
        setGuaranteeModalOpened(true);
    });

    return {
        handleRent,
        isModalOpened: guaranteeModalOpened,
        closeModal,
        onSubmit,
        rentedDuck,
        closeSuccessModal,
        successModalOpened,
        handleClaimBack,
        handleSendBack,
    };
};

export default useDuckRentHandlers;
