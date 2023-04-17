import React from 'react';

import { isBredDuckling } from '$shared/domain/ducklings';

import { ROUTES } from '$/constants';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import { useRouteParams } from '$/hooks/react-router';
import PageLoader from '$/components/common/PageLoader';
import BredDucklingPage from '$/pages/DucklingPage/BredDucklingPage';
import GenesisDucklingPage from '$/pages/DucklingPage/GenesisDucklingPage';

const DucklingPage = (): JSX.Element => {
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { data: duckling, isLoading } = useBabyDuckDetails(nftId);

    if (isLoading || duckling == null) {
        return <PageLoader />;
    }

    if (isBredDuckling(duckling)) {
        return <BredDucklingPage />;
    }

    return <GenesisDucklingPage />;
};

export default DucklingPage;
