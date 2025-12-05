import Button from '$/components/common/Button';
import useBullHatchPrice from '$/hooks/prices/useBullHatchPrice';
import { HatchBullLinks } from '$shared/utils/links';
import { useTranslation } from 'react-i18next';
import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';
import { cardsData } from './config';
import usePageData from './hooks/usePageData';

const babyBull = '/img/assets/svg/egg-coin.svg';
const HatchBullPage = (): JSX.Element => {
    const { t } = useTranslation('HatchPage');
    const { buyBull } = usePageData();
    const bullHatchPrice = useBullHatchPrice();
    console.log({ bullHatchPrice });

    const buyBullButton = (): JSX.Element => (
        <div className={st.buttonsContainer}>
            <Button
                fluid
                className={st.button}
                color="dark-green-2"
                type="icon-rounded"
                onClick={() => buyBull()}
                startIcon={<img src={babyBull} alt="" className={`${st.icon} ${st.bigIcon}`} />}
            >
                {t('hatch_bull.buttons.buy', { TNValue: (bullHatchPrice * 1500000 * 110) / 1e8 })}
            </Button>
        </div>
    );

    const introductionTexts = () => (
        <>
            <p className={st.text}>{t('hatch_bull.p1')}</p>
            <span className={st.pink}>{t('hatch_bull.p2_pink')}</span>
            <p className={st.text}>{t('hatch_bull.p2_white')}</p>
        </>
    );

    const links = [
        {
            title: 'hatch_bull.links.about_bulls.title',
            url: HatchBullLinks.AboutBulls,
        },
    ];

    return <HatchPage Texts={introductionTexts} links={links} Buttons={buyBullButton} cardsData={cardsData} />;
};

export default HatchBullPage;
