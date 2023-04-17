import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import icoArrow from '$/assets/sprite/arrow-down.svg';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Icon from '$/components/common/Icon';
import Title from '$/components/common/Title';

import st from './AdvancedFilters.module.scss';

interface IProps {
    className?: string;
}

const AdvancedFilters: FC<IProps> = ({ className, children }) => {
    const { t } = useTranslation();

    const [isOpen, setOpen] = useState(true);

    const handleClick = useEffectiveCallback(() => setOpen((flag) => !flag));

    return (
        <div className={className}>
            <button type="button" onClick={handleClick} className={cn(st.btn, { [st.opened]: isOpen })}>
                <Title as="span" size="h3">
                    {t('marketplace.advanced_filters')}
                    <Icon item={icoArrow} className={st.icoArrow} />
                </Title>
            </button>

            {isOpen && children}
        </div>
    );
};

export default AdvancedFilters;
