import { useTranslation } from 'react-i18next';
import Button from '$/components/common/Button';
import useEagleHatchPrice from '$/hooks/prices/useEagleHatchPrice';
import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';
import { cardsData } from './config';
import babyEagle from '$/assets/svg/eagle-hatching.svg';
import usePageData from './hooks/usePageData';
import { HatchEagleLinks } from '$shared/utils/links';

const HatchEaglePage = (): JSX.Element => {
    const { t } = useTranslation('HatchPage');
    const { buyEagle } = usePageData();
    const eagleHatchPrice = useEagleHatchPrice();

    const buyEagleButton = (): JSX.Element => (
        <div className={st.buttonsContainer}>
            <Button
                fluid
                className={st.button}
                color="dark-green-2"
                type="icon-rounded"
                onClick={() => buyEagle()}
                startIcon={<img src={babyEagle} alt="" className={`${st.icon} ${st.bigIcon}`} />}
            >
                {t('hatch_eagle.buttons.buy', { puzzleValue: eagleHatchPrice / 1e8 })}
            </Button>
        </div>
    );

    const introductionTexts = () => (
        <>
            <p className={st.text}>{t('hatch_eagle.p1')}</p>
            <span className={st.pink}>{t('hatch_eagle.p2_pink')}</span>
            <p className={st.text}>{t('hatch_eagle.p2_white')}</p>
        </>
    );

    const links = [
        {
            title: 'hatch_eagle.links.about_eagles.title',
            url: HatchEagleLinks.AboutEagles,
        },
    ];

    return <HatchPage Texts={introductionTexts} links={links} Buttons={buyEagleButton} cardsData={cardsData} />;
};

export default HatchEaglePage;
