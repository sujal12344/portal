import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import ROUTES from '$/constants/routes';
import artefactService from '$/services/api/artefact';

import { Card } from '../Card';
import st from './ShakeItGates.module.scss';

interface IProps {
    assetId: string;
    type: string;
}

const ShakeItGates: FC<IProps> = ({ assetId, type }) => {
    const { t } = useTranslation();
    const shakeableItemImg = artefactService.getItemImageByAssetId(assetId);
    let background = st.defaultBackground;

    switch (type) {
        case 'ART-SKELETON':
            background = st.skeletonContainer;
            break;
        case 'ART-SNW_GLBES':
            background = st.snowGlbeContainer;
            break;
    }

    return (
        <Card
            cover={<img src={shakeableItemImg} alt={t('shakeIt.globe')} />}
            coverClassName={st.imageContainer}
            className={background}
            to={generatePath(ROUTES.SHAKEIT, { nftId: assetId })}
            footer={{ text: t('shakeIt.progress'), className: st.footerContainer }}
        />
    );
};

export default ShakeItGates;
