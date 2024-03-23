import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import ExternalLink from '$/components/common/ExternalLink';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import ducklingImg from '$/assets/svg/ducks/duckling-with-bg.svg';
import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import PreviewCard from './PreviewCard';
import HatchingDuck from './HatchingDuck';
import { usePageData } from './hooks';
import { cardsData } from './config';
import st from './HatchDuckPage.module.scss';
import BuyDuckling from './BuyDuckling';

const HatchDuckPage: FC = () => {
    const { t } = useTranslation();
    const { hatchingDucks = [], lastBlock = {}, updatePageData } = usePageData();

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
                        <ExternalLink href={t('hatch_duck.links.about_ducks.link')}>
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
                        <div className={st.duckling}>
                            <img src={ducklingImg} alt="new duckling" />
                        </div>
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
                <p className={st.text}>{t('hatch_duck.p3')}</p>
                <MobileScrollerContainer className={st.cardsMiddle}>
                    <div className={st.cardsInner}>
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
        </div>
    );
};

export default HatchDuckPage;
