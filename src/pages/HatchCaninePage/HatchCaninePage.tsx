import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import useCanineHatchPrice from '$/hooks/prices/useCanineHatchPrice';

import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';
import HatchingAnimal from './HatchingCanine';
import { cardsData } from './config';
import usePageData from './hooks/usePageData';

const HatchCaninePage = (): JSX.Element => {
    const { t } = useTranslation();
    const { hatchingCanines = [], lastBlock = {}, updatePageData, buyCanine } = usePageData();
    const canineHatchPrice = useCanineHatchPrice();

    const buyCanineButton = (): JSX.Element => (
        <Button
            fluid
            className={st.button}
            color="pink"
            type="icon-rounded"
            onClick={buyCanine}
            startIcon={<img src="/img/svgIcons/question-mark.svg" alt="" className={st.icon} />}
        >
            {t('hatch_canine.buttons.buy', { wavesValue: (canineHatchPrice * 1500000 + 1500000) / 1e8 })}
        </Button>
    );

    const introductionTexts = () => (
        <>
            <p className={st.text}>{t('hatch_canine.p1')}</p>
            <span className={st.pink}>{t('hatch_canine.p2_pink')}</span>
            <p className={st.text}>{t('hatch_canine.p2_white')}</p>
        </>
    );

    const links = [];

    return (
        <HatchPage
            Texts={introductionTexts}
            links={links}
            Buttons={buyCanineButton}
            cardsData={cardsData}
            hatchingAnimals={hatchingCanines}
            HatchingElement={HatchingAnimal}
            lastBlock={lastBlock}
            updatePageData={updatePageData}
        />
    );
};

export default HatchCaninePage;
