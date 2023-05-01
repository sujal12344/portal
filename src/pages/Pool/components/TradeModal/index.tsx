import { FC, useEffect, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';

import { noop } from '$shared/utils';
import { getAssetID } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import AMMPoolService from '$/services/api/AMM-pool';
import useTrade from '$/pages/Pool/hooks/useTrade';

import classes from './TradeModal.module.css';
import Converter from '../Converter';
import { TradeData } from '../../types';
import useBuyWithCrypto from '../../hooks';
import Footer from './Footer';
import { useTradeOptions } from '../../hooks/useTradeOptions';

export type Props = { isOpen: boolean; setIsOpen: (boolean) => void };

const TradeModal: FC<Props> = ({ isOpen, setIsOpen }) => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const [realRate, setRealRate] = useState(0);

    useOnEscapePress(isOpen ? closeModal : noop);

    const { pending, options } = useTradeOptions();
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
        if (data.fromCount < 0) {
            setTradeData({
                ...data,
                cryptoFrom: data.cryptoFrom,
                toCount: 0,
            });
            return;
        }
        AMMPoolService.calculateRate({
            asset1: getAssetID(data.cryptoFrom),
            asset2: getAssetID(data.cryptoTo),
            amountToSwap: data.fromCount * DECIMALS[data.cryptoFrom],
        }).then((toCount) => {
            setTradeData({
                ...data,
                cryptoFrom: data.cryptoFrom,
                toCount: toCount / DECIMALS[data.cryptoTo],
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

    const { trade } = useTrade();

    useEffect(() => {
        AMMPoolService.calculateRate({
            asset1: getAssetID(tradeData.cryptoFrom),
            asset2: getAssetID(tradeData.cryptoTo),
            amountToSwap: tradeData.fromCount * DECIMALS[tradeData.cryptoFrom],
        }).then((toCount) => {
            setTradeData({
                ...tradeData,
                toCount: toCount / DECIMALS[tradeData.cryptoTo],
            });
        });
        AMMPoolService.getAssetToAssetPrice(getAssetID(tradeData.cryptoFrom), getAssetID(tradeData.cryptoTo)).then(
            (realRate) => {
                setRealRate(realRate);
            },
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const minimumToReceive = tradeData.toCount * 0.9;

    const onTrade = useEffectiveCallback(() => {
        trade(
            getAssetID(tradeData.cryptoTo),
            Math.ceil(minimumToReceive * DECIMALS[tradeData.cryptoTo]),
            Math.ceil(tradeData.fromCount * DECIMALS[tradeData.cryptoFrom]),
            getAssetID(tradeData.cryptoFrom),
        );
    });

    const disabled = tradeData.cryptoFrom === tradeData.cryptoTo || tradeData.fromCount <= 0;
    const priceImpact = ((realRate * tradeData.fromCount - tradeData.toCount) / (realRate * tradeData.fromCount)) * 100;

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
            <Button className={classes.button} fluid color="default" onClick={onTrade} disabled={disabled}>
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
