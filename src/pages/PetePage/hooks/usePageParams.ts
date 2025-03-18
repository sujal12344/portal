import { useParams } from 'react-router-dom';

import { useSearchParams } from '$/hooks/react-router';

type PageParams = {
    nftId?: assetId;
};
type SearchParams = {
    placeBid: 'true';
    showStartAuction: 'true';
};

const usePageParams = (): PageParams & { searchParams: { [K in keyof SearchParams]: SearchParams[K] | null } } => {
    const params = useParams<PageParams>();
    const searchParams = useSearchParams<SearchParams>();

    return {
        ...params,
        searchParams,
    };
};

export default usePageParams;
