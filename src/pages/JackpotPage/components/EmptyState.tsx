import { FC, memo } from 'react';
import { useTranslation } from 'react-i18next';
import styles from '../JackpotPage.module.scss';

interface EmptyStateProps {
    message?: string;
}

const EmptyState: FC<EmptyStateProps> = ({ message }) => {
    const { t } = useTranslation('JackpotPage');
    const displayMessage = message || t('no_data');

    return (
        <div className={styles.noDataMessage} role="status" aria-live="polite">
            {displayMessage}
        </div>
    );
};

export default memo(EmptyState);
