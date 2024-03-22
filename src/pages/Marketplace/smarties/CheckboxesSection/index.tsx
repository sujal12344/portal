import { FC, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';
import Checkbox from '$/components/common/Checkbox';

import { useFilters } from '../../hooks';
import getCheckAll from './config';
import st from './CheckboxesSection.module.scss';

interface IProps {
    className?: string;
    items: Array<{ name: string; title: string }>;
    title: string;
    paramName:
        | 'colors'
        | 'generations'
        | 'breeding'
        | 'selectedGenes'
        | 'hasAchievements'
        | 'artefactTypes'
        | 'cataloguePlacement'
        | 'uniqueGenes';
}

const CheckboxesSection: FC<IProps> = ({ className, items, paramName, title: mainTitle }) => {
    const { t } = useTranslation();
    const allValues: string[] = useMemo(() => items.map(({ name }) => name), [items]);
    const defaultValue: string[] = useMemo(() => items.map(({ name }) => name), [items]);
    const { currentParam, handleChangeParam, loadChanges } = useFilters(paramName);
    useEffect(() => {
        const listFilterName = `list-filter-${paramName}`;
        const loadList = loadChanges(listFilterName).flat();
        if (loadList.length > 0) {
            defaultValue.splice(0, defaultValue.length);
            defaultValue.push(...loadList);
        }
    }, [paramName, loadChanges, defaultValue]);
    useEffect(() => {
        handleChangeParam(defaultValue);
    }, [handleChangeParam, defaultValue]);

    const isAllSelected = getCheckAll(currentParam, items);
    const handleChange = useCallback(
        ({ currentTarget: { name } }) => {
            if (currentParam.includes(name)) {
                handleChangeParam(currentParam.filter((item) => item !== name));
            } else {
                handleChangeParam([...currentParam, name]);
            }
        },
        [currentParam, handleChangeParam],
    );

    const handleToggleAll = useCallback(() => {
        if (isAllSelected) {
            handleChangeParam([]);
        } else {
            handleChangeParam(allValues);
        }
    }, [isAllSelected, allValues, handleChangeParam]);

    return (
        <div className={className}>
            <div className={st.header}>
                <Title as="p" size="h3">
                    {mainTitle}
                </Title>

                <button type="button" className={st.toggleBtn} onClick={handleToggleAll}>
                    {t(isAllSelected ? 'marketplace.unselect_all' : 'marketplace.select_all')}
                </button>
            </div>

            {items.map(({ title, name }) => (
                <Checkbox
                    key={name}
                    checked={currentParam.includes(name)}
                    className={st.checkbox}
                    name={name}
                    onChange={handleChange}
                >
                    {t(title)}
                </Checkbox>
            ))}
        </div>
    );
};

export default CheckboxesSection;
