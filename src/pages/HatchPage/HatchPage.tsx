import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { HatchingAnimalsParamsNew } from '$shared/types/animals';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import PreviewCard from '../HatchTurtlePage/PreviewCard';
import st from './HatchPage.module.scss';
import AnimalToHatch from './components/AnimalToHatch';
import HatchGenesisRow from './components/HatchGenesisRow';
import IntroductionText from './components/IntroductionText';
import { getTextColorForBackground } from '$/components/Cards/EmptyStakingItem/utils';
import { singularize } from '$shared/utils';
import { AnimalType } from '$shared/types/animals';
import useAnimalHatchBreedingData from '$/hooks/animals/useAnimalHatchBreedingData';
import { useEffect, useState } from 'react';
import { useRecoilState } from 'recoil';
import { hatchPageRefetchAtom } from './smarties/atoms';

interface HatchPageProps {
    Texts: () => JSX.Element;
    links: Array<{
        title: string;
        url: string;
    }>;
    Buttons;
    cardsData: Array<{
        gene: string;
        name: string;
        img: string;
        background: string;
    }>;
    babies?;
    BabyCard?;
}

const HatchPage = ({ Texts, links, Buttons, cardsData, babies, BabyCard }: HatchPageProps): JSX.Element => {
    const { t } = useTranslation(['HatchPage', 'IncubatorComponent', 'translations'], { nsMode: 'fallback' });
    const location = useLocation();
    const pathname = location.pathname;
    const animalName = pathname.split('-')[1];
    const animalType = singularize(animalName).toUpperCase() as AnimalType;
    const [claimedNftsId, setClaimedNftsId] = useRecoilState(hatchPageRefetchAtom);
    const [claimedPreviousId, setClaimedPreviousId] = useState<string[]>([]);
    const { data: hatchingAnimals = [], isFetched } = useAnimalHatchBreedingData(animalType, 'hatching', {
        claimedNftsId,
        claimedPreviousId,
    }) as { data: HatchingAnimalsParamsNew[]; isFetched: boolean };

    const fetchHatchingAnimals = () => {
        const newId = Date.now().toString();
        setClaimedNftsId((prev) => [...prev, newId]);
    };

    useEffect(() => {
        if (isFetched) {
            setClaimedPreviousId(claimedNftsId);
        }
    }, [isFetched, claimedNftsId]);

    return (
        <div className={st.layout}>
            <div className={`${st.content} hatch-page-content-event`}>
                <IntroductionText Texts={Texts} links={links} Buttons={Buttons} />
                <AnimalToHatch pathname={pathname} />
                <HatchGenesisRow
                    hatchingAnimals={hatchingAnimals}
                    setClaimedNftsIds={setClaimedNftsId}
                    t={t}
                    refetchHatchingAnimals={fetchHatchingAnimals}
                />
            </div>

            <div className={st.cards}>
                <div>
                    <h5 className={st.text}>{t(`hatch_${animalName}.p3`)}</h5>
                    <MobileScrollerContainer className={st.cardsMiddle}>
                        <div className={st.duckCardsContainer}>
                            {cardsData.map(({ gene, name, background, img }) => (
                                <PreviewCard
                                    className={st[getTextColorForBackground(animalType)]}
                                    key={gene}
                                    background={background}
                                    img={img}
                                    title={name}
                                    meta={gene}
                                />
                            ))}
                        </div>
                    </MobileScrollerContainer>
                </div>
                {babies && (
                    <div>
                        <h5 className={st.text}>{t('hatch_duck.p4')}</h5>
                        <MobileScrollerContainer className={st.cardsMiddle}>
                            <div className={st.ducklingCardsContainer}>
                                {babies.map((baby) => (
                                    <BabyCard duckling={baby} key={baby.assetId} isPageWithNoParams />
                                ))}
                            </div>
                        </MobileScrollerContainer>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HatchPage;
