import React, { FC, useState } from 'react';
import cn from 'classnames';

import st from './Total.module.css';

type Props = {
    title: string;
    value: string;
    className?: string;
};

const TotalItem: FC<Props> = ({ title, value, className }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const truncateTitle = (text: string, maxLength: number) => {
        if (text.length <= maxLength) return text;
        const truncated = text.slice(0, maxLength - 6);
        return `${truncated}......${text.slice(-6)}`;
    };

    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <>
            <div className={cn(st.container, className)} onClick={toggleExpand}>
                <div className={st.title}>{truncateTitle(title, 20)}</div>
                <div className={st.value}>{value}</div>
            </div>
            {isExpanded && (
                <div className={st.modal} onClick={toggleExpand}>
                    <div className={st.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div className={st.modalHeader}>
                            <h2>{title.toUpperCase()}</h2>
                            <button className={st.closeButton} onClick={toggleExpand}>
                                &times;
                            </button>
                        </div>
                        <div className={st.modalBody}>
                            <div className={st.modalLabel}>LOCKED IN SMART CONTRACT:</div>
                            <div className={st.modalValue}>{value}</div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TotalItem;
