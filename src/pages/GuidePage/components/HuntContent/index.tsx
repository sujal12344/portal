import { IMAGES_SERVICE_URL } from '$/constants';
import { useTranslation } from 'react-i18next';
import st from './HuntContent.module.scss';
const HuntContent = (): JSX.Element => {
    const { t } = useTranslation('GuidePage');

    return (
        <div className={st.mainContainer}>
            <div className={st.subContainer}>
                <img className={st.duck} src={`${IMAGES_SERVICE_URL}/api/images/DUCK-BBBBBBBB.svg?world=hunt`} alt="" />
                <p>{t('content.hunt.play_hunt')}</p>
            </div>
            <div className={st.subContainer}>
                <img className={st.goldenEgg} src="/img/hunt/golden-egg.png" alt="" />
                <p>{t('content.hunt.catch_eggs')}</p>
            </div>
        </div>
    );
};

export default HuntContent;
