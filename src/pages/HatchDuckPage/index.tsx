import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { Duckling } from '$shared/types';
import { HatchDuckLinks } from '$shared/utils/links';

import babyDuckService from '$/services/api/baby-duck';
import useAuth from '$/hooks/useAuth';
import { DucklingCard } from '$/components/Cards';
import ExternalLink from '$/components/common/ExternalLink';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import PreviewCard from './components/PreviewCard';
import HatchingDuck from './components/HatchingDuck';
import { usePageData } from './hooks';
import { cardsData } from './config';
import BuyDuckling from './BuyDuckling';
import st from './HatchDuckPage.module.scss';

const HatchDuckPage: FC = () => {
    const { t } = useTranslation();
    const { hatchingDucks = [], lastBlock = {}, updatePageData } = usePageData();
    const { userAddress } = useAuth();
    const [babyDucks, setBabyDucks] = useState([] as Duckling[]);

    const getBabies = async () => {
        try {
            const { data: babyDucks } = await babyDuckService.fetchBabyDucksForAddress(userAddress);
            const mostGrowthBabies = babyDucks
                .filter((baby) => baby.feedNeeded === 100)
                .sort((a, b) => b.level - a.level)
                .slice(0, 4);
            setBabyDucks(mostGrowthBabies);
        } catch (error) {
            console.error('Error fetching baby ducks:', error);
        }
    };

    useEffect(() => {
        getBabies();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className={st.layout}>
            <div className={st.content}>
                <div className={st.block}>
                    <p className={st.text}>{t('hatch_duck.p2_white')}</p>
                    <p className={st.text}>
                        <ol className={st.list}>
                            <li className={st.item}>{t('hatch_duckling.steps.1')}</li>
                            <li className={st.item}>{t('hatch_duckling.steps.2')}</li>
                            <li className={st.item}>{t('hatch_duckling.steps.3')}</li>
                        </ol>
                    </p>

                    <div className={st.links}>
                        <ExternalLink href={HatchDuckLinks.AboutDucks}>
                            {t('hatch_duck.links.about_ducks.title')}
                        </ExternalLink>

                        <ExternalLink href={t('hatch_duck.links.get_strong_duck.link')}>
                            {t('hatch_duck.links.get_strong_duck.title')}
                        </ExternalLink>
                        <ExternalLink className={st.link} href={t('guide.grow_link')}>
                            {t('hatch_duckling.full_guide')}
                        </ExternalLink>
                    </div>
                    <div className={st.layout}>
                        <BuyDuckling />
                    </div>
                </div>

                {hatchingDucks.length ? (
                    <div className={cn(st.block, st.hatchedDucksList)}>
                        {hatchingDucks.map((params) => (
                            <HatchingDuck
                                key={params.txId}
                                updatePageData={updatePageData}
                                lastBlock={lastBlock}
                                duck={params}
                            />
                        ))}
                    </div>
                ) : (
                    <div className={st.block}>
                        <HatchedCardPlaceholder />
                    </div>
                )}
            </div>

            <div className={cn(st.cards)}>
                <div>
                    <h5 className={st.text}>{t('hatch_duck.p3')}</h5>
                    <MobileScrollerContainer className={st.cardsMiddle}>
                        <div className={st.duckCardsContainer}>
                            {cardsData.map(({ gene, name, background, img }) => (
                                <PreviewCard
                                    className={st.card}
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
                <div>
                    <h5 className={st.text}>{t('hatch_duck.p4')}</h5>
                    <MobileScrollerContainer className={st.cardsMiddle}>
                        <div className={st.ducklingCardsContainer}>
                            {babyDucks.map((duckling) => (
                                <DucklingCard duckling={duckling} key={duckling.assetId} isPageWithNoParams />
                            ))}
                        </div>
                    </MobileScrollerContainer>
                </div>
            </div>
        </div>
    );
};

export default HatchDuckPage;
