import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import useFelineHatchPrice from '$/hooks/prices/useFelineHatchPrice';

import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';
import HatchingFeline from './HatchingFeline';
import { cardsData } from './config';
import usePageData from './hooks/usePageData';

const HatchFelinePage = (): JSX.Element => {
    const { t } = useTranslation();
    const { hatchingFelines = [], lastBlock = {}, updatePageData, buyFeline } = usePageData();
    const felineHatchPrice = useFelineHatchPrice();

    const buyFelinesButton = (): JSX.Element => (
        <Button
            fluid
            className={st.button}
            color="pink"
            type="icon-rounded"
            onClick={buyFeline}
            startIcon={<img src="/img/svgIcons/question-mark.svg" alt="" className={st.icon} />}
        >
            {t('hatch_feline.buttons.buy', { peteValue: (felineHatchPrice * 1500000 + 1500000) / 1e8 })}
        </Button>
    );

    const introductionTexts = () => (
        <>
            <p className={st.text}>{t('hatch_feline.p1')}</p>
            <span className={st.pink}>{t('hatch_feline.p2_pink')}</span>
            <p className={st.text}>{t('hatch_feline.p2_white')}</p>
        </>
    );

    const links = [];

    return (
        <HatchPage
            Texts={introductionTexts}
            links={links}
            Buttons={buyFelinesButton}
            cardsData={cardsData}
            hatchingAnimals={hatchingFelines}
            HatchingElement={HatchingFeline}
            lastBlock={lastBlock}
            updatePageData={updatePageData}
        />
    );
};

export default HatchFelinePage;
