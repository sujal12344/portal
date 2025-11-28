import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useFilters } from '../../hooks';
import { EItemTypes } from '../../types';
import st from './TypeButton.module.scss';

interface IProps {
    disabled?: boolean;
    type: EItemTypes;
}

const TypeButton: FC<IProps> = ({ disabled, type }) => {
    const { t } = useTranslation('MarketplacePage');
    const { currentParam, handleChangeParam } = useFilters('itemType');

    const handleClick = useEffectiveCallback(() => handleChangeParam(type));

    return (
        <button
            disabled={disabled}
            type="button"
            className={cn(
                st.btn,
                { [st.active]: currentParam === type },
                'marketplace-filter-button-event',
                'xmas-marketplace-filter-button',
                {
                    'marketplace-filter-button-event-active': currentParam === type,
                },
            )}
            onClick={handleClick}
        >
            {t(`things.${type}`)}
        </button>
    );
};

export default TypeButton;
