import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { noop } from '$shared/utils';

import Title from '$/components/common/Title';
import Modal from '$/components/common/Modal';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useAuth from '$/hooks/useAuth';
import { usePetesHandler } from '$/pages/BalancePage/hooks';
import { usePeteStakedNft } from '$/hooks/pete/usePete';

import classes from './PeteStakeModal.module.scss';

interface Props {
    isOpen: boolean;
}

const StakedNfdatsModal: FC<Props> = ({ isOpen }: Props) => {
    const { t } = useTranslation();
    const { handleUnstakeNFT } = usePetesHandler();
    const { userAddress } = useAuth();
    const petes = usePeteStakedNft(userAddress).data || [];
    const onClose = () => {};

    const handleClick = (peteKey) => {
        handleUnstakeNFT(peteKey);
    };

    useOnEscapePress(isOpen ? onClose : noop);

    return (
        <Modal isShown={isOpen} className={classes.modal} onClose={onClose}>
            <p className={classes.farmName}>
                {/* {cover && <img className={classes.cover} src={cover} alt="cover" />} */}
                PETE
            </p>

            <Title as="h3" className={classes.title}>
                NFTs
            </Title>

            <div>
                {petes.map((pete, index) => (
                    <div key={pete.key}>
                        <input type="radio" id={`pete-${index}`} name="pete" value={pete.key} onChange={handleClick} />
                    </div>
                ))}
            </div>

            <Button fluid size="big" className={classes.button} onClick={handleClick}>
                {t('pete.unstake_nft')}
            </Button>

            <p className={classes.staking}>{t('pete.unstake_nft')}</p>
        </Modal>
    );
};

export default StakedNfdatsModal;
