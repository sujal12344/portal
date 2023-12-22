import React, { FC } from 'react';
import { generatePath } from 'react-router';
import { useTranslation } from 'react-i18next';

import ROUTES from '$/constants/routes';
import artefactService from '$/services/api/artefact';

import { Card } from '../Card';
import st from './ShakeItGates.module.scss';

interface IProps {
    assetId: string;
}

const ShakeItGates: FC<IProps> = ({ assetId }) => {
    const { t } = useTranslation();
    const snowGlobleImg = artefactService.getItemImage('ART-SNW_GLBES');
    return (
        <Card
            cover={<img src={snowGlobleImg} alt={t('shakeIt.globe')} />}
            coverClassName={st.imageContainer}
            to={generatePath(ROUTES.SHAKEIT, { nftId: assetId })}
            footer={{ text: t('shakeIt.progress') }}
        />
    );
};

export default ShakeItGates;
