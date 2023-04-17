import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import duckIcon from '$/assets/svg/duck.svg';
import ROUTES from '$/constants/routes';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import PreviewCard from './PreviewCard';
import HatchingDuck from './HatchingDuck';
import { usePageData } from './hooks';
import { cardsData } from './config';
import st from './HatchDuckPage.module.scss';

const HatchDuckPage: FC = () => {
    const { t } = useTranslation();
    const { hatchingDucks = [], lastBlock = {}, updatePageData } = usePageData();

    return (
        <div className={st.layout}>
            <div className={st.content}>
                <div className={st.block}>
                    <p className={st.text}>{t('hatch_duck.p1')}</p>

                    <p className={st.text}>
                        <span className={st.pink}>{t('hatch_duck.p2_pink')}</span>

                        {t('hatch_duck.p2_white')}
                    </p>

                    <div className={st.links}>
                        <ExternalLink href={t('hatch_duck.links.about_ducks.link')}>
                            {t('hatch_duck.links.about_ducks.title')}
                        </ExternalLink>

                        <ExternalLink href={t('hatch_duck.links.get_strong_duck.link')}>
                            {t('hatch_duck.links.get_strong_duck.title')}
                        </ExternalLink>
                    </div>
                </div>

                {Boolean(hatchingDucks.length) && (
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
                )}

                <div className={st.block}>
                    <Button
                        fluid
                        className={st.button}
                        href={ROUTES.MARKETPLACE_OFFERS}
                        color="pink"
                        type="icon-rounded"
                        startIcon={<img src={duckIcon} alt="" className={st.icon} />}
                    >
                        {t('hatch_duck.buttons.buy')}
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

export default HatchDuckPage;
