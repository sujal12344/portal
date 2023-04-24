import { FC, useMemo } from 'react';
import { Trans } from 'react-i18next';

import { noop } from '$shared/utils';
import { getAssetID } from '$shared/domain/constants';
import { roundAmount } from '$shared/domain/amounts';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import pricesBalanceService from '$/services/api/prices-and-balance';
import { useConverterOptions } from '$/pages/BuyEggPage/features/entities/BuyEggConverter/hooks';

import classes from './TradeModal.module.css';
import Converter from '../Converter';
import { TradeData } from '../../types';
import useBuyWithCrypto from '../../hooks';
import Footer from './Footer';

export type Props = { isOpen: boolean; setIsOpen: (boolean) => void };

// TODO: remove mock data
const minimumToReceive = 25.91731728;
const priceImpact = 0.25;

const TradeModal: FC<Props> = ({ isOpen, setIsOpen }) => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));

    useOnEscapePress(isOpen ? closeModal : noop);

    const { pending, options } = useConverterOptions();
    const { tradeData, setTradeData } = useBuyWithCrypto();

    const activeFromOption = useMemo(
        () => options.find(({ type }) => type === tradeData.cryptoFrom),
        [tradeData.cryptoFrom, options],
    );

    const activeToOption = useMemo(
        () => options.find(({ type }) => type === tradeData.cryptoTo),
        [tradeData.cryptoTo, options],
    );

    const handleExchangeSelected = useEffectiveCallback((data: TradeData, field) => {
        pricesBalanceService
            .getAssetToAssetPrice(data.fromCount, getAssetID(data.cryptoFrom), getAssetID(data.cryptoTo))
            .then((exchangeRate) => {
                setTradeData({
                    ...data,
                    cryptoFrom: data.cryptoFrom,
                    toCount: roundAmount(exchangeRate * data.fromCount, data.cryptoFrom),
                    [field]: data[field],
                });
            });
    });

    const handleExchangeFromSelected = useEffectiveCallback((data: TradeData) => {
        handleExchangeSelected(data, 'cryptoFrom');
    });

    const handleExchangeToSelected = useEffectiveCallback((data: TradeData) => {
        handleExchangeSelected(data, 'cryptoTo');
    });

    const onTrade = useEffectiveCallback(() => {
        // TODO: add trade logic
    });

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content} overlayClassName={classes.overlay}>
            <Title className={classes.title}>
                <Trans i18nKey="pool.trade_modal.title" />
            </Title>

            <Converter
                activeFromOption={activeFromOption}
                activeToOption={activeToOption}
                currentValue={tradeData}
                options={options}
                pendingOptions={pending}
                onExchangeFromSelected={handleExchangeFromSelected}
                onExchangeToSelected={handleExchangeToSelected}
            />

            <Button className={classes.button} fluid color="default" onClick={onTrade}>
                <Trans i18nKey="pool.trade_modal.submit" />
            </Button>

            <Footer
                receiveCurrency={tradeData.cryptoTo}
                priceImpact={priceImpact}
                minimumToReceive={minimumToReceive}
            />
        </Modal>
    );
};

export default TradeModal;
