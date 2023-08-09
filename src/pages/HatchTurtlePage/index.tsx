import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import duckIcon from '$/assets/svg/duck.svg';
// import ROUTES from '$/constants/routes';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import PreviewCard from './PreviewCard';
import HatchingTurtle from './HatchingTurtle';
import HatchingBreedingTurtle from './HatchingBreedingTurtle';
import { usePageData } from './hooks';
import { cardsData } from './config';
import st from './HatchTurtlePage.module.scss';

const HatchTurtlePage: FC = () => {
    const { t } = useTranslation();
    const { hatchingTurtles = [], breedingTurtles = [], lastBlock = {}, updatePageData, buyTurtle } = usePageData();

    return (
        <div className={st.layout}>
            <div className={st.content}>
                <div className={st.block}>
                    <p className={st.text}>{t('hatch_turtle.p1')}</p>

                    <p className={st.text}>
                        <span className={st.pink}>{t('hatch_turtle.p2_pink')}</span>

                        {t('hatch_turtle.p2_white')}
                    </p>

                    <div className={st.links}>
                        <ExternalLink href={t('hatch_turtle.links.about_ducks.link')}>
                            {t('hatch_turtle.links.about_ducks.title')}
                        </ExternalLink>
                    </div>
                </div>

                {Boolean(hatchingTurtles.length) && (
                    <div className={cn(st.block, st.hatchedDucksList)}>
                        {hatchingTurtles.map((params) => (
                            <HatchingTurtle
                                key={params.txId}
                                updatePageData={updatePageData}
                                lastBlock={lastBlock}
                                turtle={params}
                            />
                        ))}
                    </div>
                )}

                {Boolean(breedingTurtles.length) && (
                    <div className={cn(st.block, st.hatchedDucksList)}>
                        {breedingTurtles.map((params) => (
                            <HatchingBreedingTurtle
                                key={params.txId}
                                updatePageData={updatePageData}
                                lastBlock={lastBlock}
                                turtle={params}
                            />
                        ))}
                    </div>
                )}

                <div className={st.block}>
                    {/* <Button
                        fluid
                        className={st.button}
                        href={ROUTES.MARKETPLACE_OFFERS}
                        color="pink"
                        type="icon-rounded"
                        startIcon={<img src={duckIcon} alt="" className={st.icon} />}
                    >
                        {t('hatch_turtle.buttons.buy')}
                    </Button> */}

                    <Button
                        fluid
                        className={st.button}
                        color="pink"
                        type="icon-rounded"
                        onClick={buyTurtle}
                        startIcon={<img src={duckIcon} alt="" className={st.icon} />}
                    >
                        {t('hatch_turtle.buttons.buy')}
                    </Button>
                </div>
            </div>

            <div className={cn(st.cards)}>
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

export default HatchTurtlePage;
