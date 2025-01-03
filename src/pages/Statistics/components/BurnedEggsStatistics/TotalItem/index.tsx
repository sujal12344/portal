import React, { FC, useState } from 'react';
import styles from './Total.module.css';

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
            <div className={`${styles.container} ${className || ''}`} onClick={toggleExpand}>
                <div className={styles.title} title={title}>
                    {truncateTitle(title, 20)}
                </div>
                <div className={styles.value}>{value}</div>
            </div>
            {isExpanded && (
                <div className={styles.modal} onClick={toggleExpand}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2>{title.toUpperCase()}</h2>
                            <button className={styles.closeButton} onClick={toggleExpand}>
                                &times;
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <div className={styles.modalLabel}>BURNED EGG:</div>
                            <div className={styles.modalValue}>{value}</div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TotalItem;
