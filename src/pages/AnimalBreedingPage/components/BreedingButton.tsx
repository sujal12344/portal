import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from 'reactstrap';

import { toEggs } from '$shared/domain/amounts';

import Button from '$/components/common/Button';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import babyDuckService from '$/services/api/baby-duck';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { userEGGBalanceQueryKey } from '$/hooks/balances';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import useAllBreedingDiscountedPrices from '$/hooks/prices/useAllBreedingDiscountedPrices';
import { fixFloatRoundUp } from '$/utils/formatNumber';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import useFetchAnimalsToBreeding from '../utils/useFetchAnimalsToBreeding';

const BreedingButton = ({ path }: { path: string }): JSX.Element => {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    const { fetchData: fetchAnimalsCanBreed } = useFetchAnimalsToBreeding(path, userAddress);
    const { duck, turtle, canine, feline } = useAllBreedingDiscountedPrices();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(
        ducksForBreedingQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
        couponsQueryKey(userAddress),
    );

    const {
        selectedFirstAnimal,
        selectedSecondAnimal,
        setBornDuckling,
        setSelectedFirstAnimal,
        setSelectedSecondAnimal,
        setRefetchBreedingCards,
        refetchBreedingCards,
    } = useContext(breedingContext);

    const disabled = isLoading || !selectedFirstAnimal || !selectedSecondAnimal;

    const breed = useEffectiveCallback(async () => {
        if (!selectedFirstAnimal?.assetId || !selectedSecondAnimal?.assetId) {
            return;
        }
        try {
            setIsLoading(true);
            let transaction;
            switch (true) {
                case path === 'ducks':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedDucks,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            duck.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;
                case path === 'turtles':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedTurtles,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            turtle.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;
                case path === 'canines':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedCanines,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            canine.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }

                    break;
                case path === 'felines':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedFelines,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            feline.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;
            }
            const { fetchDetails } = await transaction;
            showSuccessMessage(t, 'Bred successfully!');
            await invalidateQueryCache();
            const transactionDetails = await fetchDetails();
            const { assetId } =
                transactionDetails?.assetUpdates.find(({ after }) => after?.name === 'BABY-11111111-HZ')?.after ?? {};
            const duckling = assetId ? await babyDuckService.fetchBabyDuckDetails(assetId) : null;
            setBornDuckling(duckling);
            setRefetchBreedingCards(!refetchBreedingCards);
            setSelectedFirstAnimal(null);
            setSelectedSecondAnimal(null);
            fetchAnimalsCanBreed();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setIsLoading(false);
    });

    let spentCoupons: integer | undefined;
    let discountedPrice: integer | undefined;
    let originalPrice: integer | undefined;
    switch (true) {
        case path === 'ducks':
            discountedPrice = toEggs(duck.discountedPrice as integer) as integer;
            spentCoupons = toEggs(duck.spentCoupons as integer) as integer;
            originalPrice = toEggs(duck.originalPrice as integer) as integer;
            break;
        case path === 'turtles':
            discountedPrice = toEggs(turtle.discountedPrice as integer) as integer;
            spentCoupons = toEggs(turtle.spentCoupons as integer) as integer;
            originalPrice = toEggs(turtle.originalPrice as integer) as integer;
            break;
        case path === 'canines':
            discountedPrice = toEggs(canine.discountedPrice as integer) as integer;
            spentCoupons = toEggs(canine.spentCoupons as integer) as integer;
            originalPrice = toEggs(canine.originalPrice as integer) as integer;
            break;
        case path === 'felines':
            discountedPrice = toEggs(feline.discountedPrice as integer) as integer;
            spentCoupons = toEggs(feline.spentCoupons as integer) as integer;
            originalPrice = toEggs(feline.originalPrice as integer) as integer;
            break;
    }

    const assetType = discountedPrice === originalPrice ? 'EGG' : 'vEGG';

    const singlePaymentType = !spentCoupons && discountedPrice ? discountedPrice : (spentCoupons as integer);

    const buttonText =
        discountedPrice === 0 || (typeof spentCoupons !== 'undefined' && spentCoupons === 0)
            ? t('breeding.breed_button.single_payment', {
                  breedingSpentCoupons: fixFloatRoundUp(singlePaymentType, { maxDecimals: 4 }),
                  assetType,
              })
            : t('breeding.breed_button.mixed_payments', {
                  breedingDiscountedValue: fixFloatRoundUp(discountedPrice as integer, { maxDecimals: 4 }),
                  breedingSpentCoupons: fixFloatRoundUp(spentCoupons as integer, { maxDecimals: 4 }),
                  assetType,
                  secondAssetType: spentCoupons === 0 ? 'vEGG' : 'EGG',
              });

    return (
        <Button
            color={disabled ? 'secondary' : 'default'}
            size="medium"
            fluid
            disabled={disabled}
            onClick={breed}
            className={st.breedBtn}
        >
            {isLoading || Number.isNaN(discountedPrice) ? <Spinner /> : buttonText}
        </Button>
    );
};

export default BreedingButton;
