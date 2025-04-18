import { generatePath, Navigate, useMatch } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';
import { PortfolioClassRoutesNames, PortfolioType } from './utils/types';

import ContentWrapper from '$/components/layout/ContentWrapper';
import useAuth from '$/hooks/useAuth';
import { ROUTES } from '$/constants';

import TabTemplate from './components/TabTemplate';
import useUserHasAnimals from './hooks/useUserHasAnimals';
import { useRouteParams } from '$/hooks/react-router';

interface PortfolioProps {
    nftType: PortfolioType;
}

const Portfolio = ({ nftType }: PortfolioProps): JSX.Element => {
    const { authType } = useAuth();
    const { address } = useRouteParams();

    const { data } = useUserHasAnimals(address);
    const redirectFirst =
        Object.entries(data || {}).find(([_, value]) => value)?.[0] || PortfolioClassRoutesNames.DUCKS;
    const isNewFarm = useMatch(ROUTES.NEW_FARM);

    if (!isAddress(address)) {
        return <Navigate to={ROUTES.WELCOME} />;
    }

    if (isNewFarm && isNewFarm.params.tab === 'all') {
        return (
            <Navigate
                to={generatePath(ROUTES[`NEW_FARM_${redirectFirst.toUpperCase()}`], {
                    address: address,
                    tab: 'all',
                    page: '1',
                })}
            />
        );
    }

    return (
        <ContentWrapper>
            <TabTemplate userAddress={address} authType={authType} nftType={nftType} />
        </ContentWrapper>
    );
};

export default Portfolio;
