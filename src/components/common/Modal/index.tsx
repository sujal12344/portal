import cn from 'classnames';
import { MouseEvent, ReactNode, ReactPortal } from 'react';
import useOnclickOutside from 'react-cool-onclickoutside';
import { createPortal } from 'react-dom';

import Icon from '$/components/common/Icon';
import useLockBodyScroll from '$/hooks/useLockBodyScroll';

import st from './Modal.module.scss';

interface IProps {
    isShown: boolean;
    hideCloseButton?: boolean;
    className?: string;
    overlayClassName?: string;
    onClose: (event: MouseEvent) => void;
    children: ReactNode;
}

const icoClose = '/img/assets/sprite/close.svg';

const Modal = ({
    isShown,
    hideCloseButton,
    children,
    className,
    overlayClassName,
    onClose,
}: IProps): ReactPortal | null => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ref = useOnclickOutside(onClose as any);

    useLockBodyScroll(isShown);

    if (!isShown) return null;

    return createPortal(
        <div className={cn(st.overlay, overlayClassName)}>
            <div className={cn(st.content, className)} ref={ref}>
                {onClose && !hideCloseButton && (
                    <button className={st.closeBtn} type="button" onClick={onClose}>
                        <Icon item={icoClose} size="xs" />
                    </button>
                )}
                {children}
            </div>
        </div>,
        document.body,
    ) as ReactPortal;
};

export default Modal;
