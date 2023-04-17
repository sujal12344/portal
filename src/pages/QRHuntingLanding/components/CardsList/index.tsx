import { useMemo } from 'react';
import cn from 'classnames';

import { shuffle } from '$shared/utils';

import st from './CardsList.module.scss';

interface Props {
    cards: ReadonlyArray<{ imgSrc?: string; title?: string }>;
    type: 'jackpot' | 'breedable' | 'nonBreedable' | '';
    className?: string;
}

const CardsList = ({ cards, className, type }: Props): JSX.Element => {
    const shuffledCards = useMemo(() => shuffle(cards), [cards]);

    return (
        <div className={cn(st.cards, { [st.oneCard]: shuffledCards.length === 1 }, className)}>
            {shuffledCards.map(({ imgSrc, title }) => (
                <article
                    key={`${title}_${imgSrc}`}
                    className={cn(st.card, { [st.onlyElement]: !title || !imgSrc, [st[type]]: true })}
                >
                    {imgSrc && <img className={st.cardImg} src={imgSrc} alt="" />}

                    {title && <h3 className={st.cardTitle}>{title}</h3>}
                </article>
            ))}
        </div>
    );
};

export default CardsList;
