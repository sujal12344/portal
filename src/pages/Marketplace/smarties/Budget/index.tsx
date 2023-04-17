import { FC } from 'react';
import { Trans } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import RangeDouble from '$/components/common/RangeDouble';

import { useFilters } from '../../hooks';
import { MAX_BUDGET_TO } from '../../constants';
import st from './Budget.module.scss';

interface IProps {
    className?: string;
}

const Budget: FC<IProps> = ({ className }) => {
    const { currentParam: budgetFrom, handleChangeParam: changeBudgetFrom } = useFilters('budgetFrom');
    const { currentParam: budgetTo, handleChangeParam: changeBudgetTo } = useFilters('budgetTo');

    const handleChangeSlider = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeBudgetFrom(from);
        } else {
            changeBudgetTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    i18nKey="marketplace.budget"
                    components={{ yellow: <Text color="yellow" /> }}
                    values={{
                        from: separateThousands(budgetFrom),
                        to: `${separateThousands(budgetTo)}${Number(budgetTo) === MAX_BUDGET_TO ? '+' : ''}`,
                    }}
                />
            </Title>

            <RangeDouble
                valueFrom={Number(budgetFrom)}
                valueTo={Number(budgetTo)}
                min={0}
                max={MAX_BUDGET_TO}
                onChange={handleChangeSlider}
            />
        </div>
    );
};

export default Budget;
