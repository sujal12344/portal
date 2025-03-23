import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import ROUTES from '$/constants/routes';

import { Card } from '../Card';
import gates from './img/rebirth_gate.svg';
import st from './RebirthGates.module.scss';

interface IProps {
    assetId: string;
    animalType: AnimalType;
}

const RebirthGates: FC<IProps> = ({ assetId, animalType }) => {
    const { t } = useTranslation();
    const animalTranslation = `${animalType.toLocaleLowerCase()}s`;
    const path = ROUTES[`REBIRTH_${animalType}`];

    return (
        <Card
            cover={<img src={gates} alt={t('rebirth.gates')} />}
            coverClassName={st.imageContainer}
            to={generatePath(path, { nftId: assetId })}
            footer={{
                text: t('rebirth.progress', { animalType: singularize(t(`animals.${animalTranslation}`)) }),
                className: st.button,
            }}
            background="#363B46"
        />
    );
};

export default RebirthGates;
