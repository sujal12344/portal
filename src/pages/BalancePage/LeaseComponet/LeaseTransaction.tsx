import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
// import { NumericFormat } from 'react-number-format';
import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { authTypeSelector } from '$/store/selectors';
import { NODE_URL } from '$/constants';
import helperService from '$/services/api/helper';
import ILease from '$/types/leases';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import styles from './LeaseTransaction.module.scss';

interface LeaseTransactionProps {
    balance: number;
    cover?: string;
}

const LeaseTransaction = ({ balance, cover }: LeaseTransactionProps): JSX.Element => {
    const authType = useSelector(authTypeSelector);
    const [isLease, setIsLease] = useState(true);
    const [amountLease, setAmountLease] = useState<string>('');
    const [leases, setLeases] = useState<ILease[]>([]);
    const { t } = useTranslation();

    const getLeases = async () => {
        const address = authService.getAccountAddress();
        const leases = await helperService.http.get(`${NODE_URL}/leasing/active/${address}`);
        setLeases(leases.data);
    };

    const lease = useEffectiveCallback(async () => {
        try {
            await transactionService.invokeAuthService(authService.leaseWaves, authType, Number(amountLease));

            showSuccessMessage(t, 'balance.leasing.success_leasing');
            setAmountLease('');
            await getLeases();
        } catch (err) {
            const error = err as Error;
            showErrorMessage(t, error.message, err);
        }
    });

    const cancelLease = useEffectiveCallback(async (leaseId: string) => {
        try {
            await transactionService.invokeAuthService(authService.cancelLease, authType, leaseId);

            showSuccessMessage(t, 'balance.leasing.succes_cancel_leasing');
            await getLeases();
        } catch (err) {
            const error = err as Error;
            showErrorMessage(t, error.message, err);
        }
    });

    const handleAmountLeaseChange = (e) => {
        const value = e.target.value;
        const formattedValue = value.replace(/[^0-9.]/g, '');
        setAmountLease(formattedValue);
    };

    const handleLease = () => {
        setIsLease(true);
    };

    const handleCancelLease = () => {
        setIsLease(false);
    };

    const maxValue = () => setAmountLease(String(balance));

    useEffect(() => {
        getLeases();
    }, []);

    return (
        <section className={`${styles.sectionMain} balance-page-lease-container-event`}>
            <div className={styles.containerLease}>
                <h4>{t('balance.leasing.title')}</h4>
                <div className={`${styles.containerButtonsLease}  balance-page-lease-button-container-event`}>
                    <button
                        type="button"
                        id={isLease ? styles.selectButtonLease : ''}
                        onClick={handleLease}
                        className={`${styles.buttonLease} ${isLease ? 'balance-page-lease-button-event' : ''}`}
                    >
                        {t('balance.leasing.button_lease')}
                    </button>
                    <button
                        type="button"
                        id={!isLease ? styles.selectButtonLease : ''}
                        className={`${styles.buttonCancelLease} ${!isLease ? 'balance-page-lease-button-event' : ''}`}
                        onClick={handleCancelLease}
                    >
                        {t('balance.leasing.button_my_leases')}
                    </button>
                </div>

                <section className={styles.sectionInputLease}>
                    {isLease ? (
                        <div className={styles.containerInputLease}>
                            <div className={styles.containerInput}>
                                <div className={`${styles.inputNumber} balance-page-lease-input-container`}>
                                    <button onClick={maxValue} type="button">
                                        MAX
                                    </button>
                                    <input
                                        type="text"
                                        value={amountLease}
                                        onChange={handleAmountLeaseChange}
                                        placeholder="0.00"
                                    />
                                </div>
                                <button type="button" onClick={lease}>
                                    {t('balance.leasing.button_lease_now')}
                                </button>
                            </div>
                            <span>
                                {t('balance.leasing.text_fee')} <b>0.001 WAVES</b>
                            </span>
                        </div>
                    ) : (
                        <div className={styles.containerMyLease}>
                            {leases.map((lease) => (
                                <div key={lease.id} className={`${styles.leaseItem} balance-page-lease-item-container`}>
                                    <div className={styles.leaseValue}>
                                        <div className={styles.img}>
                                            {cover && <img src={cover} className={styles.ico} alt="cover" />}
                                        </div>
                                        <div className={styles.value}>
                                            <p>Waves: </p>
                                            <span>{lease.amount / 1e8}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => cancelLease(lease.id)} type="button">
                                        {t('balance.leasing.button_cancel')}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </section>
    );
};

export default LeaseTransaction;
