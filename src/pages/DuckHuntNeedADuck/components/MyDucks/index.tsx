import { VFC } from 'react';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router';

import Button from '$/components/common/Button';
import PageLoader from '$/components/common/PageLoader';
import Text from '$/components/common/Text';
import { ROUTES } from '$/constants';
import { authAddressSelector } from '$/store/selectors';

import HuntDuckUserDuck from './HuntDuckUserDuck';
import st from './MyDucks.module.scss';
import useUserPageNfts from '$/pages/PortfolioPage/hooks/useUserPageNfts';
import { AnimalType } from '$shared/types/animals';

const MyDucks: VFC = () => {
    const address = useSelector(authAddressSelector);
    const { data: ducks = [], isLoading } = useUserPageNfts(AnimalType.DUCKS, address, { ducksWithHuntData: true });

    if (isLoading) {
        return <PageLoader />;
    }

    return (
        <>
            {Boolean(ducks.length) &&
                !isLoading &&
                ducks.map((duckParams) => <HuntDuckUserDuck key={duckParams.assetId} duck={duckParams} />)}

            {!ducks.length && !isLoading && (
                <Text as="p" className={st.text} size="medium">
                    You have no free ducks
                </Text>
            )}

            <Button
                href={generatePath(ROUTES.NEW_FARM, { address, tab: 'all', page: '' })}
                color="yellow"
                size="big"
                className={st.btn}
            >
                Manage your ducks
            </Button>
        </>
    );
};

export default MyDucks;
