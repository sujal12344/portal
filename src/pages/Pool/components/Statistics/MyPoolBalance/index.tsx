import cn from 'classnames';
import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Balance } from '$shared/services/AMM-pool';

import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import DepositModal from '../../DepositModal';
import WithdrawModal from '../../WithdrawModal';
import st from './MyPoolBalance.module.css';

type Props = {
    share: number;
    shareValue: number;
    balances: Balance[];
    onWithdraw: (amount: number) => void;
    onDeposit: (payments: Array<{ assetId: string; amount: number }>) => void;
    disabled?: boolean;
    userIndexStacked: number;
};

const MyPoolBalance: FC<Props> = ({
    balances,
    share,
    shareValue,
    onWithdraw,
    onDeposit,
    disabled = false,
    userIndexStacked,
}) => {
    const { t } = useTranslation('PoolPage');
    const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);

    const handleWithdrawButtonClick = useEffectiveCallback(() => {
        setIsWithdrawModalOpen(true);
    });
    const handleDepositButtonClick = useEffectiveCallback(() => {
        setIsDepositModalOpen(true);
    });

    const handleDeposit = useEffectiveCallback((payments) => {
        onDeposit(payments);
        setIsDepositModalOpen(false);
    });

    const handleWithdraw = useEffectiveCallback((amount) => {
        onWithdraw(amount);
        setIsWithdrawModalOpen(false);
    });

    return (
        <div className={cn(st.container, 'pool-item-event', { [st.disabled]: disabled })}>
            <div className={st.title}>{t('main.my_pool_balance.title')}</div>

            <div className={st.list}>
                {balances.map((poolItem, index) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <div key={poolItem.title + index} className={st.listItem}>
                        <div className={st.col}>
                            <img className={st.img} src={poolItem.cover} alt="" />
                            <span className={st.assetName}>{poolItem.title}</span>
                        </div>
                        <div className={cn(st.col, st.amount)}>{(poolItem.balance * share).toFixed(3)}</div>
                        <div className={cn(st.col, st.price)}>${(poolItem.value * share).toFixed(2)}</div>
                    </div>
                ))}
            </div>

            <div className={st.info}>
                <div className={st.infoItem}>
                    <div className={`${st.infoLabel} xmas-color-light`}>{t('main.my_pool_balance.total_value')}</div>
                    <div className={st.infoValue}>${shareValue.toFixed(2)}</div>
                </div>

                <div className={st.infoItem}>
                    <div className={`${st.infoLabel} xmas-color-light`}>{t('main.my_pool_balance.share_of_pool')}</div>
                    <div className={st.infoValue}>{`${(share * 100).toFixed(2)}%` || '-'}</div>
                </div>
            </div>

            <div className={st.actionButton}>
                <Button
                    className={`${st.button} xmas-pool-btn`}
                    onClick={handleWithdrawButtonClick}
                    disabled={disabled}
                >
                    <Trans ns="PoolPage" i18nKey="main.my_pool_balance.withdraw" />
                </Button>
                <Button className={`${st.button} xmas-pool-btn`} onClick={handleDepositButtonClick} disabled={disabled}>
                    <Trans ns="PoolPage" i18nKey="main.my_pool_balance.deposit" />
                </Button>
            </div>
            <DepositModal
                isOpen={isDepositModalOpen}
                setIsOpen={setIsDepositModalOpen}
                balances={balances}
                onDeposit={handleDeposit}
            />

            <WithdrawModal
                isOpen={isWithdrawModalOpen}
                setIsOpen={setIsWithdrawModalOpen}
                balances={balances}
                onWithdraw={handleWithdraw}
                share={share}
                userIndexStacked={userIndexStacked}
            />
        </div>
    );
};

export default MyPoolBalance;
