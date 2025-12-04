import cn from 'classnames';
import { FC, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useFilters } from '../../hooks';
import { EStrategies } from '../../types';
import st from './StrategyItem.module.scss';

interface IProps {
    type: EStrategies;
}

const StrategyItem: FC<IProps> = ({ children, type }) => {
    const { t } = useTranslation('MarketplacePage');
    const { currentParam, handleChangeParam } = useFilters('strategy');

    const handleClick = useCallback((slug) => () => handleChangeParam(slug), [handleChangeParam]);

    return (
        <div
            className={cn(
                st.item,
                { [st.active]: currentParam === type },
                'marketplace-filter-button-event',
                'xmas-marketplace-filter-button',
                {
                    'marketplace-filter-button-event-active': currentParam === type,
                },
            )}
        >
            <button type="button" className={st.btn} onClick={handleClick(type)}>
                {t(`strategies.${type}.title`)}
            </button>

            <div className={st.content}>{children}</div>
        </div>
    );
};

export default StrategyItem;
