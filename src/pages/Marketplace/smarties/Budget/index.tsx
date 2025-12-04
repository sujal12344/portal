import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import RangeDouble from '$/components/common/RangeDouble';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';

import { MAX_BUDGET_TO } from '../../constants';
import { useFilters } from '../../hooks';
import st from './Budget.module.scss';

interface IProps {
    className?: string;
}

const Budget: FC<IProps> = ({ className }) => {
    useTranslation('MarketplacePage');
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
                    i18nKey="budget"
                    ns="MarketplacePage"
                    components={{ yellow: <Text color="yellow" className="xmas-color-light" /> }}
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
