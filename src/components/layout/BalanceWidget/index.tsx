import React, { FC, useMemo } from 'react';
import cn from 'classnames';

import { toEggs, toSpice, toWaves } from '$shared/domain/amounts';
import { int, stringifyFloat } from '$shared/utils';

import { useEggBalance, useSpiceBalance, useWavesBalance } from '$/hooks/balances';
import useCoupons from '$/hooks/balances/useCoupons';
import BalanceItem from '$/components/layout/BalanceWidget/BalanceItem';
import icoEgg from '$/assets/sprite/egg.svg';
import icoWaves from '$/assets/sprite/waves.svg';
import icoSpice from '$/assets/sprite/spice.svg';

import st from './BalanceWidget.module.scss';

interface IProps {
    active?: boolean;
    className?: string;
}

const BalanceWidget: FC<IProps> = ({ active, className }) => {
    const { data: eggsBalance = int(0) } = useEggBalance();
    const { data: vEggsBalance = int(0) } = useCoupons();
    const { data: wavesBalance = int(0) } = useWavesBalance();
    const { data: spiceBalance = int(0) } = useSpiceBalance();

    const eggsTitle = useMemo(() => stringifyFloat(toEggs(eggsBalance), 4), [eggsBalance]);
    const vEggTitle = useMemo(() => stringifyFloat(toEggs(vEggsBalance), 4), [vEggsBalance]);
    const wavesTitle = useMemo(() => stringifyFloat(toWaves(wavesBalance), 4), [wavesBalance]);
    const spiceTitle = useMemo(() => stringifyFloat(toSpice(spiceBalance), 4), [spiceBalance]);

    return (
        <div className={cn(st.widget, { [st.active]: active }, className)}>
            <BalanceItem title={eggsTitle} icon={icoEgg} color="default" />
            {vEggsBalance !== 0 && <BalanceItem title={vEggTitle} icon={icoEgg} color="pink" />}
            <BalanceItem title={wavesTitle} icon={icoWaves} color="default" />
            <BalanceItem title={spiceTitle} icon={icoSpice} color="default" />
        </div>
    );
};

export default BalanceWidget;
