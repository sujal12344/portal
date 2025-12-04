import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { capitalize, singularize } from '$shared/utils';
import cn from 'classnames';

import Checkbox from '$/components/common/Checkbox';
import Title from '$/components/common/Title';
import { useFilters } from '../../hooks';
import st from './CheckboxesSection.module.scss';
import getCheckAll from './config';

interface IProps {
    className?: string;
    items: Array<{ name: string; title: string; type?: string }>;
    title: string;
    paramName:
        | 'colors'
        | 'generations'
        | 'breeding'
        | 'selectedGenes'
        | 'hasAchievements'
        | 'artefactTypes'
        | 'cataloguePlacement'
        | 'uniqueGenes'
        | 'price';
}

const CheckboxesSection: FC<IProps> = ({ className, items = [], paramName, title: mainTitle }) => {
    const { t } = useTranslation('MarketplacePage');
    const allValues: string[] = useMemo(() => items.map(({ name }) => name), [items]);
    const [isCheckboxVisible, setCheckboxVisible] = useState(false);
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

    useEffect(() => {
        handleChangeParam(allValues);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [allValues, items]);
    return (
        <div className={className}>
            <div className={st.header}>
                <Title
                    as="p"
                    size="h3"
                    onClick={() => {
                        setCheckboxVisible(!isCheckboxVisible);
                    }}
                    className={st.clickedTitle}
                >
                    {mainTitle}{' '}
                    {isCheckboxVisible ? (
                        <span className="material-symbols-outlined clicked-icon">expand_less</span>
                    ) : (
                        <span className="material-symbols-outlined clicked-icon">expand_more</span>
                    )}
                </Title>
                <button
                    type="button"
                    className={cn('xmas-color-white', isCheckboxVisible ? st.toggleBtn : st.diplayNone)}
                    onClick={handleToggleAll}
                >
                    {t(isAllSelected ? 'unselect_all' : 'select_all')}
                </button>
            </div>

            {isCheckboxVisible ? (
                items
                    .sort((a, b) => t(a.title).localeCompare(t(b.title)))
                    .map(({ title, name, type }) => (
                        <Checkbox
                            key={name}
                            checked={currentParam.includes(name)}
                            className={st.checkbox}
                            name={name}
                            onChange={handleChange}
                        >
                            {type && `${singularize(capitalize(type))}:`} {t(title)}
                        </Checkbox>
                    ))
            ) : (
                <div />
            )}
        </div>
    );
};

export default CheckboxesSection;
