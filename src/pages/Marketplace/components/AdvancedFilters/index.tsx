import cn from 'classnames';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Icon from '$/components/common/Icon';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './AdvancedFilters.module.scss';

const icoArrow = '/img/assets/sprite/arrow-down.svg';

interface IProps {
    className?: string;
}

const AdvancedFilters: FC<IProps> = ({ className, children }) => {
    const { t } = useTranslation('MarketplacePage');

    const [isOpen, setOpen] = useState(true);

    const handleClick = useEffectiveCallback(() => setOpen((flag) => !flag));

    return (
        <div className={className}>
            <button type="button" onClick={handleClick} className={cn(st.btn, { [st.opened]: isOpen })}>
                <Title as="span" size="h3">
                    {t('advanced_filters')}
                    <Icon item={icoArrow} className={st.icoArrow} />
                </Title>
            </button>

            {isOpen && children}
        </div>
    );
};

export default AdvancedFilters;
