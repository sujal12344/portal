import React, { FC } from 'react';
import { generatePath } from 'react-router';
import { useTranslation } from 'react-i18next';

import ROUTES from '$/constants/routes';

import { Card } from '../Card';
import gates from './img/rebirth_gate.svg';
import st from './RebirthGates.module.scss';

interface IProps {
    assetId: string;
}

const RebirthTurtlesGates: FC<IProps> = ({ assetId }) => {
    const { t } = useTranslation();
    return (
        <Card
            cover={<img src={gates} alt={t('rebirth.gates')} />}
            coverClassName={st.imageContainer}
            to={generatePath(ROUTES.REBIRTH_TURTLE, { nftId: assetId })}
            footer={{ text: t('rebirth.progress') }}
        />
    );
};

export default RebirthTurtlesGates;
