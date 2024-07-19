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
};

const HatchGenesisRow = ({
    hatchingAnimals,
    HatchingElement,
    updatePageData,
    lastBlock,
}: HatchGenesisRowProps): JSX.Element => (
    // const animalName = pathname.split('-')[1];

    <>
        {hatchingAnimals.length ? (
            <div className={`${st.block} ${st.hatchedDucksList}`}>
                {hatchingAnimals.slice(0, 3).map((params) => (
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
                <HatchedCardPlaceholder />
            </div>
        )}
    </>
);

export default HatchGenesisRow;
