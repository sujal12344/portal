import cn from 'classnames';
import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import icoArrowDown from '$/assets/sprite/arrow-down.svg';
import Icon from '$/components/common/Icon';

import st from './Collapse.module.scss';

interface IProps {
    open?: boolean;
    title: ReactNode;
}

const Collapsible: React.FC<IProps> = ({ open = false, children, title }) => {
    const ref = useRef<HTMLDivElement>(null);

    const [isOpen, setIsOpen] = useState(open);
    const [height, setHeight] = useState<number | undefined>(open ? undefined : 0);

    const handleFilterOpening = useCallback(() => {
        setIsOpen((prev) => !prev);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setHeight(ref.current?.getBoundingClientRect().height);
        } else {
            setHeight(0);
        }
    }, [isOpen]);

    return (
        <>
            <button type="button" className={cn(st.title, { [st.opened]: isOpen })} onClick={handleFilterOpening}>
                {title}
                <Icon size="small" item={icoArrowDown} className={st.icon} />
            </button>

            <div className={st.collapse} style={{ height }}>
                <div ref={ref}>{children}</div>
            </div>
        </>
    );
};

export default Collapsible;
