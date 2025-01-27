/* eslint-disable react-hooks/exhaustive-deps */
import { useHistory, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { useQueryClient } from 'react-query';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import Preloader from '$/components/common/Preloader';
import { PAGE_SIZE } from '$/pages/PortfolioPage/utils/constants';

import st from './TabTemplate.module.scss';
import Pagination from '../Pagination';
import DynamicFilters from '../DynamicFilters';
import UserData from '../UserData';
import { claimedNftsIdAtom, isPortfolioFetchedAtom, nftsAtom, previousNftTypeAtom } from '../../utils/atoms';
import { getLockedByUrl } from '../DynamicFilters/PropsFilters/utils';
import useRenderItem from '../../hooks/useRenderItem';
import PortfolioCardComponent from '../PortfolioCardComponent';
import useUserPageNfts from '$/pages/PortfolioPage/hooks/useUserPageNfts';
import { PortfolioTabs, PortfolioType } from '$/pages/PortfolioPage/utils/types';
import PortfolioModal from '../PortfolioModal';
import TabEmptyData from '../TabEmptyData';
import { itemsTabIsEmpty } from '../../utils/functions';

type Props = {
    userAddress: string;
    nftType: PortfolioType;
};

const TabTemplate = ({ userAddress, nftType }: Props): JSX.Element => {
    const queryClient = useQueryClient();
    const claimedNftsId = useRecoilValue(claimedNftsIdAtom);
    const previousNftType = useRecoilValue(previousNftTypeAtom);
    const [claimedPreviousIds, setClaimedPreviousIds] = useState('');
    const setPortfolioIsFetched = useSetRecoilState(isPortfolioFetchedAtom);
    const { data, isLoading, isFetched, isPreviousData, isError } = useUserPageNfts(nftType, userAddress, queryClient, {
        claimedNftsId,
        claimedPreviousIds,
    });
    const nftTypeToRender = isPreviousData && previousNftType ? previousNftType : nftType;
    const { address, tab, page } = useRouteParams(ROUTES.NEW_FARM);
    const history = useHistory();
    const location = useLocation();
    const { t } = useTranslation();
    const searchParams = new URLSearchParams(location.search);
    const setNfts = useSetRecoilState(nftsAtom);
    const itemType = location.pathname.split('/')[3];
    const [tabLocked, setTabLocked] = useState(getLockedByUrl(nftType, tab));
    const { data: pageItem, totalItems } = useRenderItem(
        data,
        tabLocked,
        searchParams,
        PAGE_SIZE,
        nftTypeToRender,
        tab,
        page,
    );

    const handlePageChange = (newPage: number) => {
        const newUrl = `/portfolio/${address}/${itemType}/${tab}/${newPage}${location.search}`;

        history.push(newUrl);
    };

    useEffect(() => {
        setPortfolioIsFetched(isFetched);

        if (data) {
            setNfts(data);
        }
        if (tab) {
            setTabLocked(getLockedByUrl(nftType, tab));
        }
        if (isFetched) {
            setClaimedPreviousIds(claimedNftsId);

            if (page) {
                localStorage.setItem('previousPage', page);
            }
        }
    }, [data, tab, isFetched, page]);

    if (isLoading) {
        return <Preloader isFullSize />;
    }

    let isEmpty = false;
    if (data && !Array.isArray(data)) {
        isEmpty = itemsTabIsEmpty(data);
    } else {
        isEmpty = !data || data.length === 0;
    }

    return (
        <div className={st.mainContainer}>
            <UserData userAddress={address} />
            <DynamicFilters />
            {isEmpty ? (
                <TabEmptyData currentRoute={itemType} data={data} isError={isError} />
            ) : (
                <div className={st.cardsContainer}>
                    {(() => {
                        if (nftTypeToRender === PortfolioTabs.ITEM) {
                            return Object.entries(pageItem).map(([key, array]) => (
                                <PortfolioCardComponent
                                    key={key}
                                    params={array}
                                    nftType={nftTypeToRender}
                                    itemType={key}
                                />
                            ));
                        }
                        if (Array.isArray(pageItem)) {
                            return pageItem?.map((item) => (
                                <PortfolioCardComponent key={item.assetId} params={item} nftType={nftTypeToRender} />
                            ));
                        }
                    })()}
                </div>
            )}
            {pageItem && nftType !== PortfolioTabs.ITEM && (
                <Pagination
                    currentPage={parseInt(page || '1', 10)}
                    itemsPerPage={PAGE_SIZE}
                    totalItems={totalItems}
                    onPageChange={handlePageChange}
                />
            )}
            <PortfolioModal queryClient={queryClient} />
        </div>
    );
};
export default TabTemplate;
