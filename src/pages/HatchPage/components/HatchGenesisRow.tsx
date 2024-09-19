import { TFunction } from 'react-i18next';
import { useLocation } from 'react-router';

import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import st from '../HatchPage.module.scss';

type HatchingElementProps = {
    updatePageData: () => void;
    lastBlock: object | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
    duck?;
    turtle?;
};

type HatchGenesisRowProps = {
    hatchingAnimals;
    HatchingElement: (props: HatchingElementProps) => JSX.Element;
    updatePageData: () => void;
    lastBlock: object | null;
    t: TFunction<'translation', undefined>;
};

const HatchGenesisRow = ({
    hatchingAnimals,
    HatchingElement,
    updatePageData,
    lastBlock,
    t,
}: HatchGenesisRowProps): JSX.Element => {
    const { pathname } = useLocation();
    const animalName = `${pathname.split('-')[1]}s`;

    return (
        <>
            {hatchingAnimals.length > 3 && (
                <span className={st.hatchedCardsCount}>
                    {t('hatch_animal.hatching_cards.cards_count', { quantity: hatchingAnimals.length })}
                </span>
            )}
            {hatchingAnimals.length ? (
                <div className={`${st.block} ${st.hatchedDucksList}`}>
                    {hatchingAnimals
                        .reverse()
                        .slice(0, 3)
                        .map((params) => (
                            <HatchingElement
                                key={params.txId}
                                updatePageData={updatePageData}
                                lastBlock={lastBlock}
                                duck={params}
                                turtle={params}
                                animal={params}
                            />
                        ))}
                </div>
            ) : (
                <div className={st.block}>
                    <HatchedCardPlaceholder animalType={animalName} />
                </div>
            )}
        </>
    );
};

export default HatchGenesisRow;
