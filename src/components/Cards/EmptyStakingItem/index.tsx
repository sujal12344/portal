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
    isSingular?: boolean;
    singularizeOpt?: boolean;
    footerText?: string;
    cardClassName?: string;
    isAuth?: boolean;
    disabled?: boolean;
}

const EmptyStakingItem: FC<IProps> = ({
    hideFooter,
    color,
    onClick,
    num,
    animalType,
    isSingular = true,
    singularizeOpt = true,
    footerText,
    cardClassName,
    isAuth,
    disabled,
}) => {
    const { t } = useTranslation();
    const animalName = animalType.toLowerCase();
    const animalProperties = ANIMAL_PROPERTIES[animalType];

    const stakingItem = isSingular
        ? singularize(animalProperties?.stakingItem as string, singularizeOpt)
        : animalProperties?.stakingItem;

    const itemName = t(`${stakingItem}.name`);
    const itemDescription = t(`${stakingItem}.put_${animalName}`);

    const bgColor = animalProperties?.colors[color];

    return (
        <Card
            background={`#${bgColor}`}
            cover={
                <img src={getStakingItemUrl(color, animalType)} alt={t(`${stakingItem}.select_${animalName}_alt`)} />
            }
            footer={{
                hidden: hideFooter,
                text: footerText ?? t(`${stakingItem}.select_${animalName}`),
                buttonClassName: st[getTextColorForBackground(animalType)],
                disabled,
            }}
            onClick={onClick}
            className={cardClassName}
            isAuth={isAuth}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                <span style={{ color: getTextColorForBackground(animalType) }}>{itemName}</span>
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text} style={{ color: getTextColorForBackground(animalType) }}>
                {itemDescription}
            </p>
        </Card>
    );
};

export default EmptyStakingItem;
