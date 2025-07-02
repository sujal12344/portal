import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { scrollToAnchor } from '$/utils/scrollFunctions';

import st from './CancelBtn.module.scss';

interface IProps {
    className?: string;
    scrollTo?: string;
    onClick?: () => void;
}

const CancelBtn: FC<IProps> = ({ className, scrollTo, onClick }) => {
    const { t } = useTranslation('AnimalPage');

    const classNames = cn(st.cancelBtn, className);
    const text = t('cancel_btn');

    const handleAnchorClick = useEffectiveCallback((event) => {
        scrollToAnchor({ offset: 20 })(event);
        onClick?.();
    });

    if (scrollTo) {
        return (
            <a href={`#${scrollTo}`} className={classNames} onClick={handleAnchorClick}>
                {text}
            </a>
        );
    }

    return (
        <button type="button" className={classNames} onClick={onClick}>
            {text}
        </button>
    );
};

export default CancelBtn;
