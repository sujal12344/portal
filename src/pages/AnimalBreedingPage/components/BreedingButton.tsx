import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from 'reactstrap';

import { toEggs } from '$shared/domain/amounts';
import { singularize } from '$shared/utils';
import { AnimalType } from '$shared/types/animals';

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
import useBreedingPriceMutants from '$/hooks/mutant/useBreedingPriceMutants';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import useFetchAnimalsToBreeding from '../utils/useFetchAnimalsToBreeding';

const BreedingButton = ({ path }: { path: string }): JSX.Element => {
    const { t } = useTranslation();
    const { selectedShelf } = useContext(breedingContext);
    const animalName = singularize(path).toUpperCase() as AnimalType;
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    const { fetchData: fetchAnimalsCanBreed } = useFetchAnimalsToBreeding(animalName, userAddress, selectedShelf);
    const { data: mutantIncubationPrice } = useBreedingPriceMutants();
    const discountedPriceObject = useAllBreedingDiscountedPrices();
    const animalPrices = discountedPriceObject[singularize(path)];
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
            switch (path) {
                case 'mutants':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.startMutantHatching,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            mutantIncubationPrice?.spicePrice,
                            mutantIncubationPrice?.eggPrice,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;
                case 'turtles':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedTurtles,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            animalPrices.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;
                case 'felines':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedFelines,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            animalPrices.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;
                case 'canines':
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedCanines,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            animalPrices.discountedPrice as integer,
                            extraFee,
                        );
                        transaction = await waitForTransaction();
                    }
                    break;

                default:
                    {
                        const { waitForTransaction } = await transactionService.invokeAuthService(
                            authService.breedDucks,
                            authType,
                            selectedFirstAnimal.assetId,
                            selectedSecondAnimal.assetId,
                            animalPrices.discountedPrice as integer,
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
    let mutantEggPrice: integer | undefined;
    let mutantSpicePrice: integer | undefined;
    if (animalName !== AnimalType.MUTANTS) {
        discountedPrice = toEggs(animalPrices.discountedPrice as integer) as integer;
        spentCoupons = toEggs(animalPrices.spentCoupons as integer) as integer;
        originalPrice = toEggs(animalPrices.originalPrice as integer) as integer;
    } else {
        mutantEggPrice = toEggs(mutantIncubationPrice?.eggPrice as integer) as integer;
        mutantSpicePrice = toEggs(mutantIncubationPrice?.spicePrice as integer) as integer;
    }

    const assetType = discountedPrice === originalPrice ? 'vEGG' : 'EGG';

    const singlePaymentType = !spentCoupons && discountedPrice ? discountedPrice : (spentCoupons as integer);

    const buttonTextCommon =
        discountedPrice === 0 || (typeof spentCoupons !== 'undefined' && spentCoupons === 0)
            ? t('breeding.breed_button.single_payment', {
                  breedingSpentCoupons: fixFloatRoundUp(singlePaymentType, { maxDecimals: 4 }),
                  assetType,
              })
            : t('breeding.breed_button.mixed_payments', {
                  breedingDiscountedValue: fixFloatRoundUp(discountedPrice as integer, { maxDecimals: 4 }),
                  breedingSpentCoupons: fixFloatRoundUp(spentCoupons as integer, { maxDecimals: 4 }),
                  assetType,
                  secondAssetType: spentCoupons === 0 ? 'EGG' : 'vEGG',
              });

    const buttonTextMutants = t('breeding.breed_button.mixed_payments', {
        breedingDiscountedValue: fixFloatRoundUp(mutantEggPrice as integer, { maxDecimals: 4 }),
        breedingSpentCoupons: fixFloatRoundUp(mutantSpicePrice as integer, { maxDecimals: 4 }),
        assetType: 'EGG',
        secondAssetType: 'SPICE',
    });

    const buttonText = path === 'mutants' ? buttonTextMutants : buttonTextCommon;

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
