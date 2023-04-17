import type { FC } from 'react';
import cn from 'classnames';

import icoClose from '$/assets/sprite/close.svg';
import Icon from '$/components/common/Icon';

import st from './CloseButton.module.scss';

interface CloseButtonProps {
    className: string;
    isMobile?: boolean;
    onClick: VoidFunction;
}

const CloseButton: FC<CloseButtonProps> = ({ className, isMobile, onClick }) => (
    <button type="button" className={cn(st.btn, { [st.isMobile]: isMobile }, className)} onClick={onClick}>
        <Icon item={icoClose} />
    </button>
);

export default CloseButton;
