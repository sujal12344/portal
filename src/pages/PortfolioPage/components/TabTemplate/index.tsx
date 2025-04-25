/* eslint-disable react-hooks/exhaustive-deps */
import { useNavigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';
import { useQueryClient } from 'react-query';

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
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { AnimalCalls, AnimalType } from '$shared/types/animals';
import { showSuccessMessage } from '$/services/utils';
import { mutantClaimHandler } from '$/components/Cards/Animal';

type Props = {
    userAddress: string;
    nftType: PortfolioType;
    authType: string;
};

const TabTemplate = ({ userAddress, nftType, authType }: Props): JSX.Element => {
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const queryClient = useQueryClient();
    const [claimedNftsId, setClaimedNftsId] = useRecoilState(claimedNftsIdAtom);
    const previousNftType = useRecoilValue(previousNftTypeAtom);
    const [claimedPreviousIds, setClaimedPreviousIds] = useState('');
    const setPortfolioIsFetched = useSetRecoilState(isPortfolioFetchedAtom);
    const { data, isLoading, isFetched, isPreviousData, isError, refetch } = useUserPageNfts(
        nftType,
        userAddress,
        queryClient,
        {
            claimedNftsId,
            claimedPreviousIds,
        },
    );
    const nftTypeToRender = isPreviousData && previousNftType ? previousNftType : nftType;
    const { address, tab, page } = useRouteParams();
    const location = useLocation();
    const navigate = useNavigate();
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

        navigate(newUrl);
    };

    const refetchData = () => {
        refetch();
    };

    const onClick = async (animal) => {
        const animalType = nftType as AnimalType;
        const asset = AnimalCalls[animalType].farmingAsset;
        const canClaimDefault = Object.values(AnimalType).includes(animalType) && animal?.farmingParams;
        const canClaimMutant = canClaimDefault && mutantClaimHandler(animal.onFarming, animal?.farmingParams);
        if ((canClaimDefault && animal.farmingParams?.toClaim > 0) || canClaimMutant) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.animalFarmingClaim,
                authType,
                extraFee,
                animal,
                tab === 'on-farming-vegg' ? undefined : animalType,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.successfully_claimed_asset', { asset });

            setClaimedNftsId(animal.assetId);
        } else if (
            animalType === AnimalType.DUCKS &&
            animal?.veggFarmingParams &&
            animal.veggFarmingParams?.toClaim > 0
        ) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.farmingVeggClaim,
                authType,
                animal.assetId,
                extraFee,
            );

            await waitForTransaction();
            showSuccessMessage(t, 'portfolio.successfully_claimed_vegg');
            setClaimedNftsId(animal.assetId);
        }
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
                                    onClick={onClick}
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
            <PortfolioModal queryClient={queryClient} />
        </div>
    );
};
export default TabTemplate;
