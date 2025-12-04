import { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';

import RangeDouble from '$/components/common/RangeDouble';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';

import { MAX_CAPACITY } from '../../constants';
import { useFilters } from '../../hooks';
import st from './Capacity.module.scss';

interface IProps {
    className?: string;
}

const Capacity: FC<IProps> = ({ className }) => {
    const { currentParam: initialCapacityFrom, handleChangeParam: changeCapacityFrom } = useFilters('capacityFrom');
    const { currentParam: initialCapacityTo, handleChangeParam: changeCapacityTo } = useFilters('capacityTo');

    const [capacityFrom, setCapacityFrom] = useState(initialCapacityFrom);
    const [capacityTo, setCapacityTo] = useState(initialCapacityTo);

    useEffect(() => {
        if (initialCapacityFrom) {
            setCapacityFrom(Number(initialCapacityFrom));
        }
    }, [initialCapacityFrom]);

    useEffect(() => {
        if (initialCapacityTo) {
            setCapacityTo(Number(initialCapacityTo));
        }
    }, [initialCapacityTo]);

    const handleChange = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            setCapacityFrom(from);
        } else {
            setCapacityTo(to);
        }
    });

    const handleChangeSliderCompleted = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeCapacityFrom(from);
        } else {
            changeCapacityTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    ns="MarketplaceRentalPage"
                    i18nKey="capacity"
                    components={{ yellow: <Text color="yellow" className="xmas-color-light" /> }}
                    values={{
                        from: capacityFrom,
                        to: `${separateThousands(capacityTo)}${Number(capacityTo) === MAX_CAPACITY ? '+' : ''}`,
                    }}
                />
            </Title>

            <RangeDouble
                valueFrom={Number(capacityFrom)}
                valueTo={Number(capacityTo)}
                onChange={handleChange}
                max={MAX_CAPACITY}
                onChangeCompleted={handleChangeSliderCompleted}
            />
        </div>
    );
};

export default Capacity;
