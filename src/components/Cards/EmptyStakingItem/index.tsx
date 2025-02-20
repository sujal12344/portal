import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import Title from '$/components/common/Title';
import { getStakingItemUrl } from '$/utils/cards';

import st from '../Artefact/Artefact.module.scss';
import { Card } from '../Card';
import { getTextColorForBackground } from './utils';

interface IProps {
    hideFooter?: boolean;
    color: string;
    onClick?: () => void;
    num?: number;
    animalType: AnimalType;
}

const EmptyStakingItem: FC<IProps> = ({ hideFooter, color, onClick, num, animalType }) => {
    const { t } = useTranslation();
    const animalName = animalType.toLowerCase();
    const animalProperties = ANIMAL_PROPERTIES.find((animal) => animal.animalType === animalType);
    const stakingItem = singularize(animalProperties?.stakingItem as string, true);

    const bgColor = animalProperties?.colors[color];

    return (
        <Card
            background={`#${bgColor}`}
            cover={
                <img src={getStakingItemUrl(color, animalType)} alt={t(`${stakingItem}.select_${animalName}_alt`)} />
            }
            footer={{
                hidden: hideFooter,
                text: t(`${stakingItem}.select_${animalName}`),
                buttonClassName: st[getTextColorForBackground(animalType)],
            }}
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                <span style={{ color: getTextColorForBackground(animalType) }}>
                    {t(`${singularize(animalProperties?.stakingItem as string, true)}.name`)}
                </span>
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text} style={{ color: getTextColorForBackground(animalType) }}>
                {t(`${singularize(animalProperties?.stakingItem as string, true)}.put_${animalName}`)}
            </p>
        </Card>
    );
};

export default EmptyStakingItem;
