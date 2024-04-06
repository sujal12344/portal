import { FC, useContext } from 'react';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Button from '$/components/common/Button';

import classes from './SelectPool.module.css';
import { BuyWithCryptoContext } from '../../context';
import { AMMDetails } from '../../types';

export type Props = {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    pools: Array<{ address: string; details: AMMDetails }>;
};

const SelectPool: FC<Props> = ({ isOpen, setIsOpen, pools }) => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const { setSelectedPool, selectedPool } = useContext(BuyWithCryptoContext);

    const selectToken = (value: string) => {
        if (!pools) return;
        const selectedPool = pools.find((item) => item.details.address === value)?.details;

        if (selectedPool) {
            setSelectedPool(selectedPool);
        }
    };

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content} overlayClassName={classes.overlay}>
            <Title className={classes.title}>Select a Pool</Title>

            <div className={classes.select}>
                <select value={selectedPool?.address} onChange={({ target }) => selectToken(target.value)}>
                    {pools.map((pool, index) => (
                        <option key={pool.address} value={pool.address}>
                            Pool #{index + 1} - {pool.details.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className={classes.button}>
                <Button color="green" onClick={closeModal}>
                    Confirm
                </Button>
            </div>
        </Modal>
    );
};

export default SelectPool;
