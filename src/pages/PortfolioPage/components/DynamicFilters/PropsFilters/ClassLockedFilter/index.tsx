import cn from 'classnames';
import { Link } from 'react-router-dom';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import { AllAnimalProps, AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import { useRouteParams } from '$/hooks/react-router';
import { ROUTES } from '$/constants';
import { lockedFilterAtom, nftsAtom } from '$/pages/PortfolioPage/utils/atoms';

import { lockedInItems } from '../utils';
import st from '../../DynamicFilters.module.scss';
import { useTranslation } from 'react-i18next';

const ClassLockedFilter = ({ itemType }: { itemType: string }): JSX.Element | null => {
    const nfts = useRecoilValue(nftsAtom) as AllAnimalProps[];
    const { t } = useTranslation();
    const { address, tab } = useRouteParams(ROUTES.NEW_FARM);
    const animal = singularize(itemType).toUpperCase() as AnimalType;

    const handlePageChange = (newTab: string) => {
        const newTabUrl = newTab.replace(/-Duck(s)?/i, '').toLowerCase();
        const newUrl = `/portfolio/${address}/${itemType}/${newTabUrl}/1`;
        return newUrl;
    };

    const canHideLocksFilter = (filterParam: string | undefined) => {
        if (filterParam === 'unlocked') {
            if (nfts.some((nft) => nft.locks?.length === 0)) return true;
        } else if (!filterParam) {
            return true;
        } else {
            return nfts.some((nft) => nft.locks?.some((lock) => lock.dApp === filterParam));
        }
    };

    if (!Object.values(AnimalType).includes(animal)) return null;

    return (
        <div className={st.lockedInContainer}>
            <h5 className={st.filterHeaders}>Locked:</h5>
            {Object.entries(lockedInItems(animal)).map(([key, value]) => {
                if (!value || !canHideLocksFilter(value.filterParam)) return;
                const { urlText } = value;

                return (
                    <Link
                        to={() => handlePageChange(urlText)}
                        key={key}
                        className={cn({ [st.selectedFilter]: urlText === tab })}
                    >
                        {t(`portfolio.filters.${value.urlText.replaceAll('-', '_')}`) + ' '}

                        {value.urlText === 'all' && t(`portfolio.tabs.${animal.toLowerCase()}s`)}
                    </Link>
                );
            })}
        </div>
    );
};

export default ClassLockedFilter;
