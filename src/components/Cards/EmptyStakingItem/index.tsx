import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import Title from '$/components/common/Title';
import { getStakingItemUrl } from '$/utils/cards';

import st from '../Artefact/Artefact.module.scss';
import { Card } from '../Card';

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
    return (
        <Card
            background={`#${animalProperties?.colors[color]}`}
            cover={
                <img src={getStakingItemUrl(color, animalType)} alt={t(`${stakingItem}.select_${animalName}_alt`)} />
            }
            footer={{ hidden: hideFooter, text: t(`${stakingItem}.select_${animalName}`) }}
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t(`${singularize(animalProperties?.stakingItem as string, true)}.name`)}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>
                {t(`${singularize(animalProperties?.stakingItem as string, true)}.put_${animalName}`)}
            </p>
        </Card>
    );
};

export default EmptyStakingItem;
