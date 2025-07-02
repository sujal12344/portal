import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import cn from 'classnames';

import st from '../DynamicFilters.module.scss';
import { useRouteParams } from '$/hooks/react-router';
import { useSetRecoilState } from 'recoil';
import { previousNftTypeAtom } from '$/pages/PortfolioPage/utils/atoms';
import { singularize } from '$shared/utils';
import { PortfolioType } from '$/pages/PortfolioPage/utils/types';
import { PortfolioItemsRoutesNames, PortfolioClassRoutesNames } from '../../../utils/types';
import useUserHasAnimals from '$/pages/PortfolioPage/hooks/useUserHasAnimals';

const TypeFilters = ({ isDesktop }: { isDesktop?: boolean }): JSX.Element => {
    const { t } = useTranslation('PortfolioPage');
    const location = useLocation();
    const navigate = useNavigate();
    const { address } = useRouteParams();
    const { data, error } = useUserHasAnimals(address);
    const setPreviousNftType = useSetRecoilState(previousNftTypeAtom);
    const pathname = location.pathname.split('/');
    const classRoutes = Object.values(PortfolioClassRoutesNames).filter((route) => {
        if (data) {
            return Object.entries(data).some(([key, value]) => key === route && value);
        }
        return true; // if backend error, return all tabs
    });
    const allTypes = [...classRoutes, ...Object.values(PortfolioItemsRoutesNames)];

    const updateTypePath = (type: string) => {
        setPreviousNftType(singularize(pathname[3]).toUpperCase() as PortfolioType);
        if (type === 'items') {
            navigate(`/portfolio/${address}/${type}`);
        } else if (type === 'shake-it') {
            navigate(`/portfolio/${address}/${type}/1`);
        } else {
            navigate(`/portfolio/${address}/${type}/all/1`);
        }
    };

    return (
        <div className={cn(st.typeFiltersContainer, { [st.typeFiltersMobileContainer]: !isDesktop })}>
            {allTypes.map((item) => (
                <button
                    key={item}
                    onClick={() => updateTypePath(item)}
                    className={cn({ [st.isActiveYellow]: pathname[3] === item })}
                >
                    {t(`tabs.${item.replace('-', '_')}`)}
                </button>
            ))}
        </div>
    );
};
export default TypeFilters;
