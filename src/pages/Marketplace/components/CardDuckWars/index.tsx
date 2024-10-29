import cn from 'classnames';
import { FC } from 'react';

import Title from '$/components/common/Title';

import st from './CardDuckWars.module.scss';
import average from './img/average.svg';
import bulletproof from './img/bulletproof.svg';
import oneStep from './img/oneStep.svg';

const IMAGES_MAP = { average, bulletproof, oneStep };

interface IProps {
    cards: string[];
}

const CardDuckWars: FC<IProps> = ({ cards = [] }) => {
    const withCounter = cards.length > 3;

    return (
        <div className={cn(st.duckWars, { [st.withoutCounter]: !withCounter })}>
            {cards.slice(0, 3).map((slug) => (
                <img className={st.img} key={slug} src={IMAGES_MAP[slug]} alt="" />
            ))}

            {withCounter && <Title as="span" size="h3" className={st.moreCount}>{`+${cards.length - 3}`}</Title>}
        </div>
    );
};

export default CardDuckWars;
