import { Navigate } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';
import { PortfolioType } from './utils/types';

import ContentWrapper from '$/components/layout/ContentWrapper';
import useAuth from '$/hooks/useAuth';
import { ROUTES } from '$/constants';

import TabTemplate from './components/TabTemplate';

interface PortfolioProps {
    nftType: PortfolioType;
}

const Portfolio = ({ nftType }: PortfolioProps): JSX.Element => {
    const { userAddress, authType } = useAuth();

    if (!isAddress(userAddress)) {
        return <Navigate to={ROUTES.WELCOME} />;
    }

    return (
        <ContentWrapper>
            <TabTemplate userAddress={userAddress} authType={authType} nftType={nftType} />
        </ContentWrapper>
    );
};

export default Portfolio;
