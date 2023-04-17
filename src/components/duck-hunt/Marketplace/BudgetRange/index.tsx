import { SyntheticEvent, useState, VFC, useCallback, Dispatch, SetStateAction, useEffect } from 'react';

import Text from '$/components/common/Text';
import Range from '$/components/common/Range';

import st from './BudgetRange.module.scss';

interface Props {
    onBlur: Dispatch<SetStateAction<number>>;
}

const MAX_PRICE = 100;

const BudgetRange: VFC<Props> = ({ onBlur }) => {
    const [budget, setBudget] = useState(MAX_PRICE);

    useEffect(() => {
        onBlur(MAX_PRICE);
    }, [onBlur]);

    const handleChange = useCallback(({ currentTarget: { value } }: SyntheticEvent<HTMLInputElement>) => {
        setBudget(Number(value));
    }, []);

    const handleBlur = useCallback(
        ({ currentTarget: { value } }: SyntheticEvent<HTMLInputElement>) => {
            onBlur(Number(value));
        },
        [onBlur],
    );

    return (
        <div className={st.container}>
            <p>
                Budget up to <Text color="yellow">{budget} EGG</Text>
            </p>

            <Range
                color="yellow"
                className={st.range}
                min={0}
                max={MAX_PRICE}
                value={budget}
                onChange={handleChange}
                onBlur={handleBlur}
            />
        </div>
    );
};

export default BudgetRange;
