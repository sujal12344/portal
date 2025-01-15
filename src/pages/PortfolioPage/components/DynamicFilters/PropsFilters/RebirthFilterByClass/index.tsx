import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { Link } from 'react-router-dom';
import cn from 'classnames';

import st from '../../DynamicFilters.module.scss';
import { AllAnimalProps, AnimalType } from '$shared/types/animals';
import { useRecoilValue } from 'recoil';
import { nftsAtom } from '$/pages/PortfolioPage/utils/atoms';
import { useRouteParams } from '$/hooks/react-router';
import { ROUTES } from '$/constants';

const RebirthFilterByClass = ({ itemType }: { itemType: string }) => {
    const { t } = useTranslation();
    const location = useLocation();
    const { tab } = useRouteParams(ROUTES.NEW_FARM_REBIRTH);
    const allTypes = Object.values(AnimalType).filter((type) => type !== AnimalType.MUTANTS);
    const nfts = useRecoilValue(nftsAtom) as AllAnimalProps[][];
    const mappedNfts = allTypes.reduce((acc, type, ind) => {
        if (nfts[ind]) {
            acc[type] = nfts[ind];
        }
        return acc;
    }, {});

    const updateTypePath = (type: string) => {
        const pathSegments = location.pathname.split('/');
        pathSegments[4] = type;
        return pathSegments.join('/');
    };

    if (itemType !== 'rebirths') return null;

    return (
        <div className={st.filterByContainer}>
            <h5 className={st.filtersHeaders}>Filter By:</h5>
            {allTypes.map((item) => {
                if (mappedNfts[item] && mappedNfts[item].length === 0) return;
                const path = `${item}s`.toLowerCase();
                return (
                    <Link key={item} to={updateTypePath(path)} className={cn({ [st.selectedFilter]: tab === path })}>
                        {t(`portfolio.tabs.${path}`)}
                    </Link>
                );
            })}
        </div>
    );
};

export default RebirthFilterByClass;
