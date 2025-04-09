import { Animal, DucklingCard, RebirthGates } from '$/components/Cards';
import DuckV2 from '$/components/Cards/DuckV2';
import { PortfolioTabs, PortfolioType } from '$/pages/PortfolioPage/utils/types';
import { AnimalType } from '$shared/types/animals';
import ShakeItGates from '$/components/Cards/ShakeItGates';
import PortfolioItemCard from './PortfolioItemCard';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';

const PortfolioCardComponent = ({
    params,
    nftType,
    itemType,
    withoutLink = false,
    buttonText,
    onClick,
    onRebirthClaim,
}: {
    params;
    nftType: PortfolioType | 'ALL-CLASSES';
    itemType?: string;
    withoutLink?: boolean;
    buttonText?: string;
    onClick?;
    onRebirthClaim?;
}): JSX.Element | null => {
    switch (nftType) {
        case AnimalType.DUCKS:
            return <DuckV2 params={params} withoutLink={withoutLink} buttonText={buttonText} onClick={onClick} />;
        case AnimalType.TURTLES:
        case AnimalType.CANINES:
        case AnimalType.FELINES:
        case AnimalType.MUTANTS:
        case AnimalType.EAGLES:
            return (
                <Animal
                    params={params}
                    animalType={nftType as AnimalType}
                    withoutLink={withoutLink}
                    buttonText={buttonText}
                    onClick={onClick}
                />
            );
        case PortfolioTabs.DUCKLING:
            return <DucklingCard duckling={params} />;
        case PortfolioTabs.REBIRTH:
            return (
                <RebirthGates animalType={params.animalType} assetId={params.assetId} onRebirthClaim={onRebirthClaim} />
            );
        case PortfolioTabs.SHAKEIT:
            return <ShakeItGates assetId={params.assetId} type={params.type} />;
        case PortfolioTabs.ITEM:
            return <PortfolioItemCard itemType={itemType} params={params} onClick={onClick} />;
        case 'ALL-CLASSES':
            return (
                <Animal
                    params={params}
                    animalType={ANIMAL_TYPE_BY_PREFIX[itemType as AnimalType]}
                    withoutLink={withoutLink}
                    buttonText={buttonText}
                    onClick={onClick}
                />
            );
        default:
            return null;
    }
};

export default PortfolioCardComponent;
