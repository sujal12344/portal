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
import useBreedingPrice, { useBreedingPriceSpentCoupons } from '$/hooks/prices/useBreedingPrice';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { userEGGBalanceQueryKey } from '$/hooks/balances';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import useTurtleIncubationPrice from '$/hooks/prices/useTurtleIncubationPrice';
import useCanineIncubationPrice from '$/hooks/prices/useCanineIncubationPrice';
import useFelineBreedingPrice from '$/hooks/prices/useFelineIncubationPrice';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import useFetchAnimalsToBreeding from '../utils/useFetchAnimalsToBreeding';

const BreedingButton = ({ path }: { path: string }): JSX.Element => {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    const ducksBreedingPrice = useBreedingPrice();
    const turtleIncubationPrice = useTurtleIncubationPrice();
    const canineIncubationPrice = useCanineIncubationPrice();
    const felineIncubationPrice = useFelineBreedingPrice();
    const { fetchData: fetchAnimalsCanBreed } = useFetchAnimalsToBreeding(path, userAddress);
    const breedingSpentCouponsVal = useBreedingPriceSpentCoupons();

    const breedingSpentCoupons = toEggs(breedingSpentCouponsVal as integer);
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
                            ducksBreedingPrice as integer,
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
                            turtleIncubationPrice as integer,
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
                            canineIncubationPrice as integer,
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
                            felineIncubationPrice as integer,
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

    return (
        <Button
            color={disabled ? 'secondary' : 'default'}
            size="medium"
            fluid
            disabled={disabled}
            onClick={breed}
            className={st.breedBtn}
        >
            {isLoading || Number.isNaN(breedingSpentCoupons) ? (
                <Spinner />
            ) : (
                t('breeding.breed_button.title', { breedingSpentCoupons })
            )}
        </Button>
    );
};

export default BreedingButton;
