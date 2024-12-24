import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import useFelineHatchPrice from '$/hooks/prices/useFelineHatchPrice';
import artefactService from '$/services/api/artefact';
import useAuth from '$/hooks/useAuth';
import babyFeline from '$/assets/svg/baby-feline.svg';

import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';
import HatchingFeline from './HatchingFeline';
import { cardsData } from './config';
import usePageData from './hooks/usePageData';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';

const HatchFelinePage = (): JSX.Element => {
    const { t } = useTranslation();
    const { hatchingFelines = [], lastBlock = {}, updatePageData, buyFeline } = usePageData();
    const felineHatchPrice = useFelineHatchPrice();
    const felineHatchCouponImage = artefactService.getItemImage('ART-FELCPN');
    const { userAddress } = useAuth();
    const { data: artefacts } = useArtefactUserV2(userAddress);
    const felineCoupon = artefacts?.find((item) => item.name === 'ART-FELCPN');

    const buyFelinesButton = (): JSX.Element => (
        <div className={st.buttonsContainer}>
            <Button
                fluid
                className={st.button}
                color="genotype"
                type="icon-rounded"
                onClick={() => buyFeline()}
                startIcon={<img src={babyFeline} alt="" className={`${st.icon} ${st.biggerIcon}`} />}
            >
                {t('hatch_feline.buttons.buy', { peteValue: (felineHatchPrice * 1500000 + 1500000) / 1e8 })}
            </Button>

            {felineCoupon && (
                <Button
                    fluid
                    className={st.button}
                    color="green"
                    type="icon-rounded"
                    onClick={() => buyFeline(felineCoupon?.assetId)}
                    startIcon={<img src={felineHatchCouponImage} alt="" className={`${st.icon} ${st.bigIcon}`} />}
                >
                    <span className={st.textButton}>
                        {t('hatch_feline.buttons.buy_with_cpn', {
                            peteValue: ((felineHatchPrice * 1500000 + 1500000) / 1e8) * 0.85,
                        })}
                    </span>
                </Button>
            )}
        </div>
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
