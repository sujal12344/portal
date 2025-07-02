import { useState } from 'react';
import cn from 'classnames';
import { useNavigate, useLocation } from 'react-router-dom';
import st from '../DynamicFilters.module.scss';
import ClassLockedFilter from './ClassLockedFilter';
import SortByProps from './SortByProps';
import FilterByProps from './FilterByProps';
import RebirthFilterByClass from './RebirthFilterByClass';
import icoClose from '$/assets/svg/close.svg';
import { useTranslation } from 'react-i18next';
import { useRecoilValue } from 'recoil';
import { nftsAtom } from '$/pages/PortfolioPage/utils/atoms';
import TypeFilters from '../TypeFilters';

const PropsFilters = ({ isDesktop }: { isDesktop: boolean }): JSX.Element | null => {
    const [toggleFilters, setToggleFilters] = useState(false);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const itemType = pathname.split('/')[3];
    const { t } = useTranslation('PortfolioPage');
    const nfts = useRecoilValue(nftsAtom);

    const updateUrl = (params) => {
        const newUrl = `${pathname}?${params.toString()}`;
        navigate(newUrl, { replace: true });
    };

    if (itemType === 'items' || !Array.isArray(nfts)) return null;

    return (
        <>
            <button
                type="button"
                className={cn(st.propsFiltersButton, { [st.isActiveYellow]: toggleFilters })}
                onClick={() => setToggleFilters(!toggleFilters)}
            >
                {t('filters.open_filters_btn')}
            </button>
            {/* <SearchGenes/>  future content */}

            <div
                className={cn(
                    { [st.propsFiltersContainerHidden]: !toggleFilters, [st.scrollEnabled]: !isDesktop },
                    st.propsFiltersContainer,
                    'portfolio-filter-event',
                )}
            >
                <button
                    type="button"
                    className={st.closeFiltersButton}
                    onClick={() => setToggleFilters(!toggleFilters)}
                >
                    <img src={icoClose} alt="close button" className={st.icoClose} />
                </button>
                {!isDesktop && <TypeFilters />}
                <RebirthFilterByClass itemType={itemType} />
                <ClassLockedFilter itemType={itemType} />
                <FilterByProps itemType={itemType} updateUrl={(params) => updateUrl(params)} />
                <SortByProps itemType={itemType} updateUrl={(params) => updateUrl(params)} />
            </div>
        </>
    );
};

export default PropsFilters;
