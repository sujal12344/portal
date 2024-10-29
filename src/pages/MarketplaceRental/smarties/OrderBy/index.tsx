import cn from 'classnames';
import { FC, useMemo } from 'react';

import Sorting from '$/components/Sorting';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useSorts } from '../../hooks';
import { OrderDirection } from '../../state/sorts';
import { EMarketplaceSorting } from '../../types';
import st from './OrderBy.module.scss';
import getSortingItems from './config';

interface IProps {
    className?: string;
    dropdownClassName?: string;
    arrowClassName?: string;
}

const OrderBy: FC<IProps> = ({ arrowClassName, className, dropdownClassName }) => {
    const { currentParam, handleChangeParam: changeOrder } = useSorts('orderBy');
    const [orderBy, orderDirection] = currentParam.split(':');

    const items = useMemo(() => getSortingItems(), []);

    const handleSort = useEffectiveCallback(({ currentTarget: { name } }) => {
        if (name === orderBy) {
            changeOrder(
                `${name as EMarketplaceSorting}:${
                    orderDirection === OrderDirection.DESC ? OrderDirection.ASC : OrderDirection.DESC
                }`,
            );
        } else {
            changeOrder(`${name as EMarketplaceSorting}:${OrderDirection.ASC}`);
        }
    });

    return (
        <Sorting
            isASC={orderDirection === OrderDirection.ASC}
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
