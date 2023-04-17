import { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Title from '$/components/common/Title';
import Text from '$/components/common/Text';
import RangeDouble from '$/components/common/RangeDouble';
import { separateThousands } from '$/utils/formatNumber';

import { useFilters } from '../../hooks';
import st from './Productivity.module.scss';
import { MAX_PRODUCTIVITY } from '../../constants';

interface IProps {
    className?: string;
}

const Productivity: FC<IProps> = ({ className }) => {
    const { currentParam: initialProductivityFrom, handleChangeParam: changeProductivityFrom } =
        useFilters('productivityFrom');
    const { currentParam: initialProductivityTo, handleChangeParam: changeProductivityTo } =
        useFilters('productivityTo');

    const [productivityFrom, setProductivityFrom] = useState(initialProductivityFrom);
    const [productivityTo, setProductivityTo] = useState(initialProductivityTo);

    useEffect(() => {
        if (initialProductivityFrom) {
            setProductivityFrom(Number(initialProductivityFrom));
        }
    }, [initialProductivityFrom]);

    useEffect(() => {
        if (initialProductivityTo) {
            setProductivityTo(Number(initialProductivityTo));
        }
    }, [initialProductivityTo]);

    const handleChange = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            setProductivityFrom(from);
        } else {
            setProductivityTo(to);
        }
    });

    const handleChangeSliderCompleted = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeProductivityFrom(from);
        } else {
            changeProductivityTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    i18nKey="marketplace_rental.productivity"
                    components={{ yellow: <Text color="yellow" /> }}
                    values={{
                        from: productivityFrom,
                        to: `${separateThousands(productivityTo)}${
                            Number(productivityTo) === MAX_PRODUCTIVITY ? '+' : ''
                        }`,
                    }}
                />
            </Title>

            <RangeDouble
                valueFrom={Number(productivityFrom)}
                valueTo={Number(productivityTo)}
                onChange={handleChange}
                max={MAX_PRODUCTIVITY}
                onChangeCompleted={handleChangeSliderCompleted}
            />
        </div>
    );
};

export default Productivity;
