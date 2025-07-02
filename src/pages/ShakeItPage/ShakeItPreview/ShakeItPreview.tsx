import { ShakesItProps } from '$shared/types/shakesIt';

import Title from '$/components/common/Title';
import artefactService from '$/services/api/artefact';

import st from './ShakeItPreview.module.scss';
import { useTranslation } from 'react-i18next';

const ShakeItPreview = ({ shakeItResult }: { shakeItResult: ShakesItProps }) => {
    const { t } = useTranslation('ArtefactsTypes');
    const winList: string[] = [
        shakeItResult.win0,
        shakeItResult.win1,
        shakeItResult.win2,
        shakeItResult.win3,
        shakeItResult.win4,
        shakeItResult.win5,
        shakeItResult.win6,
    ].filter((win): win is string => win !== undefined);

    const Preview = winList.map((item) => {
        const itemImage = artefactService.getItemImage(item);
        return (
            <div key={item} className={st.imageContainer}>
                <img className={st.shakeImage} src={itemImage} alt={`${item}`} />

                <Title size="h2" className={st.title}>
                    {t(`${item.toLowerCase().replace('-', '_')}.title`)}
                </Title>
            </div>
        );
    });
    return <div className={st.contentContainer}>{Preview}</div>;
};

export default ShakeItPreview;
