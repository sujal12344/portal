import { VFC } from 'react';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router';

import { ROUTES } from '$/constants';
import { authAddressSelector } from '$/store/selectors';
import PageLoader from '$/components/common/PageLoader';
import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import useUserDucksOnHunt from '$/hooks/hunt/useUserDucksOnHunt';

import HuntDuckUserDuck from './HuntDuckUserDuck';
import st from './MyDucks.module.scss';

const MyDucks: VFC = () => {
    const address = useSelector(authAddressSelector);
    const { data: ducks = [], isLoading } = useUserDucksOnHunt();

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

            <Button href={generatePath(ROUTES.FARM, { address })} color="yellow" size="big" className={st.btn}>
                Manage your ducks
            </Button>
        </>
    );
};

export default MyDucks;
