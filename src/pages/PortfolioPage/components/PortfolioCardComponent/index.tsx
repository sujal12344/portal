import { Animal, DucklingCard, RebirthGates } from '$/components/Cards';
import DuckV2 from '$/components/Cards/DuckV2';
import { PortfolioTabs, PortfolioType } from '$/pages/PortfolioPage/utils/types';
import { AnimalType } from '$shared/types/animals';
import ShakeItGates from '$/components/Cards/ShakeItGates';
import PortfolioItemCard from './PortfolioItemCard';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { Fragment } from 'react/jsx-runtime';

const PortfolioCardComponent = ({
    params,
    nftType,
    itemType,
    withoutLink = false,
    buttonText,
    onClick,
    footerEl,
    refetchData,
    children,
}: {
    params;
    nftType: PortfolioType | AnimalType[] | 'ALL-CLASSES';
    itemType?: string;
    withoutLink?: boolean;
    buttonText?: string;
    onClick?;
    footerEl?: JSX.Element;
    onRebirthClaim?;
    children?;
    refetchData?: () => void;
}): JSX.Element | null => {
    const renderCard = (type: PortfolioType | AnimalType | 'ALL-CLASSES') => {
        switch (type) {
            case AnimalType.DUCKS:
                return (
                    <DuckV2
                        params={params}
                        withoutLink={withoutLink}
                        buttonText={buttonText}
                        onClick={onClick}
                        footerEl={footerEl}
                        refetch={refetchData}
                    >
                        {children}
                    </DuckV2>
                );
            case AnimalType.TURTLES:
            case AnimalType.CANINES:
            case AnimalType.FELINES:
            case AnimalType.MUTANTS:
            case AnimalType.EAGLES:
                return (
                    <Animal
                        params={params}
                        animalType={type as AnimalType}
                        withoutLink={withoutLink}
                        buttonText={buttonText}
                        onClick={onClick}
                        footerEl={footerEl}
                        refetch={refetchData}
                    />
                );
            case PortfolioTabs.DUCKLING:
                return <DucklingCard duckling={params} />;
            case PortfolioTabs.REBIRTH:
                return (
                    <RebirthGates
                        animalType={params.animalType}
                        assetId={params.assetId}
                        onRebirthClaim={refetchData as () => void}
                    />
                );

            case PortfolioTabs.SHAKEIT:
                return <ShakeItGates assetId={params.assetId} type={params.type} onShakeItClaim={refetchData} />;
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

    if (Array.isArray(nftType)) {
        return (
            <>
                {nftType.map((type) => {
                    if (ANIMAL_TYPE_BY_PREFIX[params.type] !== type) return null;
                    return <Fragment key={params.assetId}>{renderCard(type)}</Fragment>;
                })}
            </>
        );
    }

    return renderCard(nftType);
};

export default PortfolioCardComponent;
