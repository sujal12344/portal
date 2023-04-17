import { FC, useEffect, useMemo } from 'react';
import { useSetRecoilState } from 'recoil';
import cn from 'classnames';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Sorting from '$/components/Sorting';

import { useFilters, useSorts } from '../../hooks';
import { getOrderBy } from '../../utils';
import sortsAtom from '../../state/sorts';
import getSortingItems from './config';
import st from './OrderBy.module.scss';

interface IProps {
    className?: string;
    dropdownClassName?: string;
    arrowClassName?: string;
}

const OrderBy: FC<IProps> = ({ arrowClassName, className, dropdownClassName }) => {
    const setSort = useSetRecoilState(sortsAtom);

    const { currentParam: dealType } = useFilters('dealType');
    const { currentParam: itemType } = useFilters('itemType');
    const { currentParam: strategy } = useFilters('strategy');
    const { currentParam: orderBy, handleChangeParam: changeOrder } = useSorts('orderBy');
    const { currentParam: orderDirection, handleChangeParam: changeDirection } = useSorts('orderByAsc');

    const items = useMemo(() => getSortingItems({ dealType, itemType, strategy }), [dealType, itemType, strategy]);

    useEffect(() => {
        setSort({ orderBy: getOrderBy(dealType), orderByAsc: true });
    }, [dealType, setSort]);

    const handleSort = useEffectiveCallback(({ currentTarget: { name } }) => {
        changeOrder(name);

        if (name === orderBy) {
            changeDirection(!orderDirection);
        } else {
            changeDirection(true);
        }
    });

    return (
        <Sorting
            isASC={orderDirection}
            className={cn(st.sorting, className)}
            dropdownClassName={dropdownClassName}
            arrowClassName={arrowClassName}
            current={orderBy || ''}
            items={items}
            onClick={handleSort}
        />
    );
};

export default OrderBy;
