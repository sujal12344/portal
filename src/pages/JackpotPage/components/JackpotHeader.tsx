import { ChangeEvent, FC, memo } from 'react';
import { useTranslation } from 'react-i18next';
import styles from '../JackpotPage.module.scss';

interface JackpotHeaderProps {
    searchValue: string;
    selectedType: string;
    typeOptions: string[];
    onSearchChange: (value: string) => void;
    onTypeChange: (value: string) => void;
}

const JackpotHeader: FC<JackpotHeaderProps> = ({
    searchValue,
    selectedType,
    typeOptions,
    onSearchChange,
    onTypeChange,
}) => {
    const { t } = useTranslation<'JackpotPage', undefined>('JackpotPage');

    const handleSearchInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        onSearchChange(e.target.value);
    };

    const handleTypeSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
        onTypeChange(e.target.value);
    };

    return (
        <div className={styles.header}>
            <h1 className={styles.title}>{t('title')}</h1>
            <div className={styles.searchBoxWrapper}>
                <input
                    className={styles.searchBox}
                    type="text"
                    placeholder={t('search_placeholder')}
                    value={searchValue}
                    onChange={handleSearchInputChange}
                    aria-label={t('search_aria_label')}
                />
                <select
                    className={styles.typeSelect}
                    value={selectedType}
                    onChange={handleTypeSelectChange}
                    aria-label={t('type_filter_aria_label')}
                >
                    {typeOptions.map((type) => (
                        <option key={type} value={type}>
                            {type === 'all' ? t('all_types') : type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
};

export default memo(JackpotHeader);
