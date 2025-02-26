import { Switch, Route, Redirect } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';
import { AnimalType } from '$shared/types/animals';

import ContentWrapper from '$/components/layout/ContentWrapper';
import useAuth from '$/hooks/useAuth';
import { ROUTES } from '$/constants';

import TabTemplate from './components/TabTemplate';
import { PortfolioTabs } from './utils/types';
import { useRouteParams } from '$/hooks/react-router';

const Portfolio = (): JSX.Element => {
    const { authType } = useAuth();
    const { address } = useRouteParams(ROUTES.NEW_FARM);

    if (!isAddress(address)) {
        return <Redirect to={ROUTES.WELCOME} />;
    }

    return (
        <ContentWrapper>
            <Switch>
                <Route
                    path={ROUTES.NEW_FARM_DUCKS}
                    render={() => <TabTemplate userAddress={address} authType={authType} nftType={AnimalType.DUCKS} />}
                />
                <Route
                    path={ROUTES.NEW_FARM_TURTLES}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={AnimalType.TURTLES} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_MUTANTS}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={AnimalType.MUTANTS} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_CANINES}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={AnimalType.CANINES} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_FELINES}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={AnimalType.FELINES} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_EAGLES}
                    render={() => <TabTemplate userAddress={address} authType={authType} nftType={AnimalType.EAGLES} />}
                />
                <Route
                    path={ROUTES.NEW_FARM_DUCKLINGS}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={PortfolioTabs.DUCKLING} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_REBIRTH}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={PortfolioTabs.REBIRTH} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_SHAKE_IT}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={PortfolioTabs.SHAKEIT} />
                    )}
                />
                <Route
                    path={ROUTES.NEW_FARM_ITEMS}
                    render={() => (
                        <TabTemplate userAddress={address} authType={authType} nftType={PortfolioTabs.ITEM} />
                    )}
                />

                <Redirect from={ROUTES.NEW_FARM} to={ROUTES.NEW_FARM_DUCKS} />
            </Switch>
        </ContentWrapper>
    );
};

export default Portfolio;
