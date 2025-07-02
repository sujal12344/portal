import { FC, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Preloader from '$/components/common/Preloader';
import { useEGGTokenDetailsBalance } from '$/hooks/balances';
import { useCommonCollectiveFarms } from '$/hooks/farms';
import { sort } from '$/utils/functional';

import st from './CollectiveFarmsContent.module.scss';
import RangeWithInput from './RangeWithInput';
import Table from './Table';

const DEFAULT_COUNT = 10;

const CollectiveFarmsContent: FC = () => {
    const { t } = useTranslation('GuidePage');
    const { isLoading, data = { price: null } } = useEGGTokenDetailsBalance();
    const { farms } = useCommonCollectiveFarms();
    const [count, setCount] = useState(DEFAULT_COUNT);

    const farmsSortedByApy = useMemo(
        () =>
            sort(
                (a, b) => (b.farmApy ?? 0) - (a.farmApy ?? 0),
                farms.filter(({ farmApy }) => farmApy),
            ),
        [farms],
    );

    if (isLoading) {
        return <Preloader isFullSize />;
    }

    return (
        <div className={st.container}>
            <RangeWithInput count={count} setCount={setCount} eggPrice={data.price ?? 0} />

            <Table farms={farmsSortedByApy} count={count} eggPrice={data.price ?? 0} />

            <p className={st.message}>{t('content.collective_farms.info')}</p>
        </div>
    );
};

export default CollectiveFarmsContent;
