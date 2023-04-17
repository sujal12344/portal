import React, { FC, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';

import { useCommonCollectiveFarms } from '$/hooks/farms';
import { sort } from '$/utils/functional';
import Preloader from '$/components/common/Preloader';
import { useEGGTokenDetailsBalance } from '$/hooks/balances';

import Table from './Table';
import RangeWithInput from './RangeWithInput';
import st from './CollectiveFarmsContent.module.scss';

const DEFAULT_COUNT = 10;

const CollectiveFarmsContent: FC = () => {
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

            <p className={st.message}>
                <Trans i18nKey="guide_page.content.collective_farms.info" />
            </p>
        </div>
    );
};

export default CollectiveFarmsContent;
