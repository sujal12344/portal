import { FC, useContext, useEffect } from 'react';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { BuyWithCryptoContext } from '../../context';
import { AMMDetails } from '../../types';
import classes from './SelectPool.module.css';
import { useNavigate } from 'react-router-dom';
import { useRouteParams } from '$/hooks/react-router';
import { isAddress } from '$shared/domain/guards';
import { useTranslation } from 'react-i18next';

type Props = {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    pools: Array<{ address: string; details: AMMDetails }>;
};

const SelectPool: FC<Props> = ({ isOpen, setIsOpen, pools }) => {
    const { t } = useTranslation('PoolPage');
    const navigate = useNavigate();
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const { setSelectedPool, selectedPool } = useContext(BuyWithCryptoContext);
    const { address } = useRouteParams();

    const isValidAddress = isAddress(address) && pools.some((pool) => pool.address === address);

    const defaultAddress = isValidAddress ? address : pools.length > 0 ? pools[0].address : '';

    const selectToken = (value: string) => {
        if (!pools) return;
        const selectedPool = pools.find((item) => item.address === value)?.details;

        if (selectedPool) {
            setSelectedPool(selectedPool);
            navigate(`/pool/${value}`);
        }
    };

    useEffect(() => {
        if (defaultAddress) {
            selectToken(defaultAddress);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedPool]);

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content} overlayClassName={classes.overlay}>
            <Title className={classes.title}>Select a Pool</Title>
            <Title className={classes.title}>{t('header.select')}</Title>

            <div className={classes.select}>
                <select
                    value={selectedPool?.address || defaultAddress}
                    onChange={({ target }) => selectToken(target.value)}
                >
                    {pools.map((pool, index) => (
                        <option key={pool.address} value={pool.address}>
                            Pool #{index + 1} - {pool.details.name}
                            {t('select_pool.pool_option', { index: index + 1, name: pool.details.name })}
                        </option>
                    ))}
                </select>
            </div>

            <div className={classes.button}>
                <Button color="green" onClick={closeModal}>
                    Confirm
                    {t('select_pool.confirm')}
                </Button>
            </div>
        </Modal>
    );
};

export default SelectPool;
