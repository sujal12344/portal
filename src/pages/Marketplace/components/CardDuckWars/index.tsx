import cn from 'classnames';
import { FC } from 'react';

import Title from '$/components/common/Title';
import st from './CardDuckWars.module.scss';

interface IProps {
    cards: string[];
}

const CardDuckWars: FC<IProps> = ({ cards = [] }) => {
    const withCounter = cards.length > 3;

    return (
        <div className={cn(st.duckWars, { [st.withoutCounter]: !withCounter })}>
            {cards.slice(0, 3).map((card) => (
                <img className={st.img} key={card} src={`/img/cards/${card}.png`} alt={card} />
            ))}

            {withCounter && (
                <Title as="span" size="h3" className={st.moreCount}>
                    {`+${cards.length - 3}`}
                </Title>
            )}
        </div>
    );
};

export default CardDuckWars;
