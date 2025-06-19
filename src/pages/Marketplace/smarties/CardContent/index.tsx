import cn from 'classnames';
import { FC } from 'react';

import { IDuckStrategy } from '$shared/types/marketplaces';

import CardDuckH from '../../components/CardDuckH';
import CardDuckHunt from '../../components/CardDuckHunt';
import CardFarming from '../../components/CardFarming';
import { useFilters } from '../../hooks';
import { EStrategies } from '../../types';
import st from './CardContent.module.scss';

interface IProps {
    className?: string;
    data: IDuckStrategy;
}

const getComponentsMap = (data: IDuckStrategy) => {
    const { estReward, duckHunt: { total, eggsPerDay } = {} } = data;

    return {
        [EStrategies.FARMING]: <CardFarming estReward={estReward} />,
        [EStrategies.DUCK_HUNT]: <CardDuckHunt eggsPerDay={eggsPerDay} />,
        [EStrategies.JUST_TO_HAVE]: <CardDuckH total={total} eggsPerDay={eggsPerDay} />,
    };
};

const CardContent: FC<IProps> = ({ className, data }) => {
    const { currentParam: strategy } = useFilters('strategy');

    if (strategy === EStrategies.JUST_TO_HAVE || strategy === EStrategies.COLLECTION) {
        return null;
    }

    return <div className={cn(st.content, className)}>{getComponentsMap(data)[strategy]}</div>;
};

export default CardContent;
