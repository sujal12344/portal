import { SyntheticEvent, useCallback, useState, VFC } from 'react';

import BudgetRange from './BudgetRange';
import MarketDucks from './MarketDucks';
import SortBy from './SortBy';
import { options, SortedByEnum } from './config';

interface Props {
    className?: string;
}

const Marketplace: VFC<Props> = ({ className }) => {
    const [maxBudget, setMaxBudget] = useState(100);
    const [current, setCurrent] = useState(options[0]?.name);

    const handleSort = useCallback(({ currentTarget: { name } }: SyntheticEvent<HTMLButtonElement>) => {
        setCurrent(name as SortedByEnum);
    }, []);

    return (
        <div className={className}>
            <BudgetRange onBlur={setMaxBudget} />

            <SortBy options={options} current={current} onClick={handleSort} />

            <MarketDucks maxBudget={maxBudget} sortBy={current} />
        </div>
    );
};

export default Marketplace;
