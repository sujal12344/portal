import { FC } from 'react';
import cn from 'classnames';

import { IDuckStrategy } from '$shared/types/marketplaces';

import CardFarming from '../../components/CardFarming';
import CardMetaRace from '../../components/CardMetaRace';
import CardDuckWars from '../../components/CardDuckWars';
import CardDuckHunt from '../../components/CardDuckHunt';
import CardDuckH from '../../components/CardDuckH';
import { useFilters } from '../../hooks';
import { EStrategies } from '../../types';
import st from './CardContent.module.scss';

interface IProps {
    className?: string;
    data: IDuckStrategy;
}

const getComponentsMap = (data: IDuckStrategy) => {
    const { duckWarsCards, farming: { farmingPower } = {}, duckHunt: { total, eggsPerDay } = {}, metaRace } = data;

    return {
        [EStrategies.FARMING]: <CardFarming farmingPower={farmingPower} />,
        [EStrategies.DUCK_WARS]: <CardDuckWars cards={duckWarsCards} />,
        [EStrategies.METARACE]: <CardMetaRace params={metaRace?.params} />,
        [EStrategies.DUCK_HUNT]: <CardDuckHunt eggsPerDay={eggsPerDay} />,
        [EStrategies.JUST_TO_HAVE]: <CardDuckH total={total} eggsPerDay={eggsPerDay} />,
    };
};

const CardContent: FC<IProps> = ({ className, data }) => {
    const { currentParam: strategy } = useFilters('strategy');

    if (strategy === EStrategies.JUST_TO_HAVE || strategy === EStrategies.COLLECTION) {
        return <div className={cn(st.content, className)}>{getComponentsMap(data)[strategy]}</div>;
    }

    return <div className={cn(st.content, className)}>{getComponentsMap(data)[strategy]}</div>;
};

export default CardContent;
