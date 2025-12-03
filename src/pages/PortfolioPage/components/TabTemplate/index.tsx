/* eslint-disable react-hooks/exhaustive-deps */
import { useNavigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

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
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { onClaimAnimal } from '../../utils/transactions';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';

type Props = {
    address: string;
    nftType: PortfolioType;
    authType: string;
};

const TabTemplate = ({ address, nftType, authType }: Props): JSX.Element => {
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [claimedNftsId, setClaimedNftsId] = useRecoilState(claimedNftsIdAtom);
    const { checkTaskCompletion } = useTaskCompletionCheck();
    const previousNftType = useRecoilValue(previousNftTypeAtom);
    const setPortfolioIsFetched = useSetRecoilState(isPortfolioFetchedAtom);
    const { data, isLoading, isFetched, isError, refetch, isPlaceholderData } = useUserPageNfts(nftType, address, {
        claimedNftsId,
        ducksWithHuntData: true,
    });
    const nftTypeToRender = isPlaceholderData && previousNftType ? previousNftType : nftType;
    const { tab, page } = useRouteParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation('PortfolioPage');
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

        navigate(newUrl);
    };

    const refetchData = () => {
        refetch();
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
            <UserData address={address} />
            <DynamicFilters />
            {isEmpty ? (
                <TabEmptyData currentRoute={itemType} isError={isError} />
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
                                    refetchData={refetchData}
                                />
                            ));
                        }
                        if (Array.isArray(pageItem)) {
                            return pageItem?.map((item) => (
                                <PortfolioCardComponent
                                    key={item.assetId}
                                    params={item}
                                    nftType={nftTypeToRender}
                                    onClick={async () => {
                                        await onClaimAnimal(item, nftType, authType, t, extraFee, tab);
                                        setClaimedNftsId(item.assetId);

                                        // Check for task completion (VEGG tasks)
                                        try {
                                            await checkTaskCompletion();
                                        } catch (error) {
                                            console.error('[TabTemplate] Failed to check task completion:', error);
                                        }
                                    }}
                                    refetchData={refetchData}
                                />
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
            <PortfolioModal />
        </div>
    );
};
export default TabTemplate;
