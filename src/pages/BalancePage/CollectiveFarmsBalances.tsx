import Preloader from '$/components/common/Preloader';
import { useCollectiveFarmsBalance } from '$/hooks/farms';

import CollectiveFarmBalanceItem from './CollectiveFarmBalanceItem';

const CollectiveFarmsBalances = (): JSX.Element => {
    const { data = [], isLoading } = useCollectiveFarmsBalance();

    if (isLoading) {
        return <Preloader />;
    }

    return (
        <>
            {data.map((collectiveFarmBalance) => (
                <CollectiveFarmBalanceItem
                    key={collectiveFarmBalance.contract}
                    collectiveFarmBalance={collectiveFarmBalance}
                />
            ))}
        </>
    );
};

export default CollectiveFarmsBalances;
