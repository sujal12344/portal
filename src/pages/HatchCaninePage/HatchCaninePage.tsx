import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import useCanineHatchPrice from '$/hooks/prices/useCanineHatchPrice';
import artefactService from '$/services/api/artefact';
import useAuth from '$/hooks/useAuth';
import { fixFloatRoundUp } from '$/utils/formatNumber';
import babyCanine from '$/assets/svg/baby-canine.svg';

import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';
import HatchingAnimal from './HatchingCanine';
import { cardsData } from './config';
import usePageData from './hooks/usePageData';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';

const HatchCaninePage = (): JSX.Element => {
    const { t } = useTranslation();
    const { hatchingCanines = [], lastBlock = {}, updatePageData, buyCanine } = usePageData();
    const canineHatchPrice = useCanineHatchPrice();
    const canineHatchCouponImage = artefactService.getItemImage('ART-CANCPN');
    const { userAddress } = useAuth();
    const { data: artefacts } = useArtefactUserV2(userAddress);
    const canineCoupon = artefacts?.find((item) => item.name === 'ART-CANCPN');

    const buyCanineButton = (): JSX.Element => (
        <div className={st.buttonsContainer}>
            <Button
                fluid
                className={st.button}
                color="light-brown"
                type="icon-rounded"
                onClick={() => buyCanine()}
                startIcon={<img src={babyCanine} alt="" className={`${st.icon} ${st.biggerIcon}`} />}
            >
                {t('hatch_canine.buttons.buy', { wavesValue: (canineHatchPrice * 1500000 + 1500000) / 1e8 })}
            </Button>
            {canineCoupon && (
                <Button
                    fluid
                    className={st.button}
                    color="green"
                    type="icon-rounded"
                    onClick={() => buyCanine(canineCoupon?.assetId)}
                    startIcon={<img src={canineHatchCouponImage} alt="" className={`${st.icon} ${st.bigIcon}`} />}
                >
                    <span className={st.textButton}>
                        {t('hatch_canine.buttons.buy_with_cpn', {
                            wavesValue: fixFloatRoundUp(((canineHatchPrice * 1500000 + 1500000) / 1e8) * 0.85, {
                                maxDecimals: 4,
                            }),
                        })}
                    </span>
                </Button>
            )}
        </div>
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
