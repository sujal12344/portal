import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { HatchTurtleLinks } from '$shared/utils/links';

import turtleIcon from '$/assets/svg/turtles/turtle-hatching.svg';
import Button from '$/components/common/Button';
import useTurtleHatchPrice from '$/hooks/prices/useTurtleHatchPrice';

import HatchPage from '../HatchPage';
import st from './HatchTurtlePage.module.scss';
import HatchingTurtle from './HatchingTurtle';
import { cardsData } from './config';
import { usePageData } from './hooks';

const HatchTurtlePage: FC = () => {
    const { t } = useTranslation();
    const { hatchingTurtles = [], lastBlock = {}, updatePageData, buyTurtle } = usePageData();
    const turtleHatchPrice = useTurtleHatchPrice();

    const buyTurtleButton = (): JSX.Element => (
        <Button
            fluid
            className={st.button}
            color="pink"
            type="icon-rounded"
            onClick={buyTurtle}
            startIcon={<img src={turtleIcon} alt="" className={st.icon} />}
        >
            {t('hatch_turtle.buttons.buy', { eggValue: (turtleHatchPrice * 1500000 + 1500000) / 1e8 })}
        </Button>
    );

    const introductionTexts = () => (
        <>
            <p className={st.text}>{t('hatch_turtle.p1')}</p>
            <span className={st.pink}>{t('hatch_turtle.p2_pink')}</span>
            <p className={st.text}>{t('hatch_turtle.p2_white')}</p>
        </>
    );

    const links = [
        {
            title: 'hatch_turtle.links.about_turtles.title',
            url: HatchTurtleLinks.AboutTurtles,
        },
    ];

    return (
        <HatchPage
            Texts={introductionTexts}
            links={links}
            Buttons={buyTurtleButton}
            cardsData={cardsData}
            hatchingAnimals={hatchingTurtles}
            HatchingElement={HatchingTurtle}
            lastBlock={lastBlock}
            updatePageData={updatePageData}
        />
    );
};

export default HatchTurtlePage;
