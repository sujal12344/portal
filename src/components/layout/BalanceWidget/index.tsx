import cn from 'classnames';
import { FC, useMemo } from 'react';

import { toEggs, toPete, toSpice, toWaves } from '$shared/domain/amounts';
import { int, stringifyFloat } from '$shared/utils';

import icoPete from '$/assets/svg/DUCK-GGGGGGGG.svg';
import icoEgg from '$/assets/svg/egg.svg';
import icoSpice from '$/assets/svg/spice.svg';
import icoVEGG from '$/assets/svg/vegg.svg';
import icoWaves from '$/assets/svg/waves.svg';
import icoPuzzle from '$/assets/svg/puzzle_logo.png';
import BalanceItem from '$/components/layout/BalanceWidget/BalanceItem';
import { useEggBalance, usePeteBalance, usePuzzleBalance, useSpiceBalance, useWavesBalance } from '$/hooks/balances';
import useCoupons from '$/hooks/balances/useCoupons';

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
    const { data: peteBalance = int(0) } = usePeteBalance();
    const { data: puzzleBalance = int(0) } = usePuzzleBalance();

    const eggsTitle = useMemo(() => stringifyFloat(toEggs(eggsBalance), 4), [eggsBalance]);
    const vEggTitle = useMemo(() => stringifyFloat(toEggs(vEggsBalance), 4), [vEggsBalance]);
    const wavesTitle = useMemo(() => stringifyFloat(toWaves(wavesBalance), 4), [wavesBalance]);
    const spiceTitle = useMemo(() => stringifyFloat(toSpice(spiceBalance), 4), [spiceBalance]);
    const peteTitle = useMemo(() => stringifyFloat(toPete(peteBalance), 4), [peteBalance]);
    const puzzleTitle = useMemo(() => stringifyFloat(puzzleBalance / 1e8, 4), [puzzleBalance]);

    return (
        <div className={cn(st.widget, { [st.active]: active }, className, 'header-actions-item-event')}>
            <BalanceItem title={eggsTitle} icon={icoEgg} color="default" />
            {vEggsBalance !== 0 && <BalanceItem title={vEggTitle} icon={icoVEGG} color="pink" />}
            <BalanceItem title={wavesTitle} icon={icoWaves} color="default" />
            <BalanceItem title={spiceTitle} icon={icoSpice} color="default" />
            <BalanceItem title={peteTitle} icon={icoPete} color="default" className={st.icoPete} />
            <BalanceItem title={puzzleTitle} icon={icoPuzzle} color="default" />
        </div>
    );
};

export default BalanceWidget;
