/* eslint-disable @typescript-eslint/no-explicit-any */
import { useTranslation } from 'react-i18next';

import { IDuckDetailsLocked } from '$shared/types/ducks';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { AnimalCalls, AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import { IMutantDetailsLocked } from '$shared/types/mutants';

import { Tabs } from '$/components/old-pages/Portfolio/misc';
import Button from '$/components/common/Button';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';

interface IButtonStats {
    className?: string;
    items: { [index: number]: any[] };
    activeTab: number;
    authType: string;
    extraFee: integer | undefined;
    updateAnimals: (adddress: string) => void;
    userAddress: string;
}

const ClaimRewardsButton = ({
    items,
    activeTab,
    authType,
    extraFee,
    className,
    updateAnimals,
    userAddress,
}: IButtonStats): JSX.Element => {
    const { t } = useTranslation();

    const farmingDucks: IDuckDetailsLocked[] = items[Tabs.OnFarming]
        .filter((duck) => duck.farmingParams.toClaim >= 1e6)
        .slice(0, 7);
    // const farmingTurtles: ITurtleDetailsLocked[] = items[Tabs.TurtlesOnFarming]
    //     .filter((turtle) => turtle.farmingParams.toClaim > 0)
    //     .slice(0, 7);
    const farmingCanines: IAnimalDetailsLocked[] = items[Tabs.CaninesOnFarming]
        .filter((canine) => canine.farmingParams.toClaim >= 1e6)
        .slice(0, 7);
    const farmingFelines: IAnimalDetailsLocked[] = items[Tabs.FelinesOnFarming]
        .filter((feline) => feline.farmingParams.toClaim >= 1e6)
        .slice(0, 7);
    const farmingVegg: IDuckDetailsLocked[] = items[Tabs.OnVeggFarming]
        .filter((duck) => duck.farmingParams.toClaim >= 1e6)
        .slice(0, 7);
    const farmingMutants: IMutantDetailsLocked[] = items[Tabs.MutantsOnFarming]
        .filter(
            (mutant) =>
                mutant.farmingParams &&
                Object.entries(mutant.farmingParams).some(
                    ([key, item]) =>
                        typeof item === 'object' &&
                        item !== null &&
                        'toClaim' in item &&
                        typeof (item as { toClaim: number }).toClaim === 'number' &&
                        (((key === 'EGG' || key === 'SPICE') && (item as { toClaim: number }).toClaim > 1e6) ||
                            ((key === 'VEGG' || key === 'FEED') && (item as { toClaim: number }).toClaim > 1e6)),
                ),
        )
        .slice(0, 7);

    let farmingType;
    let arrayType: Array<IDuckDetailsLocked | ITurtleDetailsLocked | IAnimalDetailsLocked | IMutantDetailsLocked>;

    switch (activeTab) {
        case Tabs.AllDucks:
        case Tabs.OnFarming:
            farmingType = AnimalType.DUCKS;
            arrayType = farmingDucks;
            break;
        // case Tabs.Turtles:
        // case Tabs.TurtlesOnFarming:
        //     farmingType = AnimalType.TURTLES;
        //     arrayType = farmingTurtles;
        //     break;
        case Tabs.OnVeggFarming:
            farmingType = undefined;
            arrayType = farmingVegg;
            break;
        case Tabs.Canines:
        case Tabs.CaninesOnFarming:
            farmingType = AnimalType.CANINES;
            arrayType = farmingCanines;
            break;
        case Tabs.Felines:
        case Tabs.FelinesOnFarming:
            farmingType = AnimalType.FELINES;
            arrayType = farmingFelines;
            break;
        case Tabs.Mutants:
        case Tabs.MutantsOnFarming:
            farmingType = AnimalType.MUTANTS;
            arrayType = farmingMutants;
            break;
        default:
            farmingType = AnimalType.DUCKS;
            arrayType = farmingDucks;
            break;
    }

    const onClaimRewards = async () => {
        try {
            await authService.massClaimRewards(authType, extraFee, arrayType, farmingType);
            showSuccessMessage(t, 'portfolio.successfully_claimed_asset', {
                asset: farmingType === undefined ? 'VEGG' : AnimalCalls[farmingType].farmingAsset,
            });
            updateAnimals(userAddress);
        } catch (err) {
            transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
        }
    };

    const shownTabs = [
        Tabs.AllDucks,
        Tabs.Canines,
        Tabs.Felines,
        Tabs.Mutants,
        Tabs.OnFarming,
        Tabs.OnVeggFarming,
        Tabs.CaninesOnFarming,
        Tabs.FelinesOnFarming,
        Tabs.MutantsOnFarming,
    ];

    return (
        <>
            {shownTabs.includes(activeTab) && (
                <Button disabled={arrayType.length === 0} color="yellow" className={className} onClick={onClaimRewards}>
                    {t('portfolio.claim_reward')}
                </Button>
            )}
        </>
    );
};

export default ClaimRewardsButton;
