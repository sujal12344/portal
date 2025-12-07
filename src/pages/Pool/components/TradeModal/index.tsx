import { FC, useContext, useEffect, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';

import { getAssetID } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';
import { noop } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useTrade from '$/pages/Pool/hooks/useTrade';
import AMMPoolService from '$/services/api/AMM-pool';

import { BuyWithCryptoContext } from '../../context';
import useBuyWithCrypto from '../../hooks';
import { useTradeOptions } from '../../hooks/useTradeOptions';
import { TradeData } from '../../types';
import Converter from '../Converter';
import Footer from './Footer';
import classes from './TradeModal.module.css';

type Props = { isOpen: boolean; setIsOpen: (boolean) => void };

const TradeModal: FC<Props> = ({ isOpen, setIsOpen }) => {
    const { isAuth } = useAuth();
    const { selectedPool } = useContext(BuyWithCryptoContext);
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const [baseRate, setBaseRate] = useState(0);

    useOnEscapePress(isOpen ? closeModal : noop);

    const { pending, options, refetch } = useTradeOptions({ amm: selectedPool?.address || '' });
    const { tradeData, setTradeData } = useBuyWithCrypto();

    const activeFromOption = useMemo(
        () => options.find(({ type }) => type === tradeData.cryptoFrom),
        [tradeData.cryptoFrom, options],
    );

    const activeToOption = useMemo(
        // the default option for cryptoTo is always SPICE, the second find will never trigger after the selection because the tradeData is already set.
        // so basically the find type === PETE is just a new default option for pools that don't have SPICE as an asset.
        // type === SPICE and type === WAVES are used as fallback defaults because there's no viable way to dynamically choose the best default option when the component initializes.
        // This is a hardcoded approach to cover common cases for some pools. WAVES is placed last because it's likely to be present in almost all pools when neither SPICE nor PETE are available.
        () =>
            options.find(({ type }) => type === tradeData.cryptoTo) ||
            options.find(({ type }) => type === 'PETE' || type === 'SPICE' || type === 'WAVES'),
        [tradeData.cryptoTo, options],
    );

    const calculateRateAfterTrade = useEffectiveCallback((data, field?) => {
        if (selectedPool?.address === undefined) return;
        AMMPoolService.calculateRateAfterTrade({
            asset1: getAssetID(data.cryptoFrom),
            asset2: getAssetID(data.cryptoTo),
            amountToSwap: data.fromCount * DECIMALS[data.cryptoFrom],
            amm: selectedPool?.address,
        }).then((toCount) => {
            const value = toCount / (data.fromCount * DECIMALS[data.cryptoFrom]);
            // setRateAfterTrade(value);
            if (field) {
                setTradeData({
                    ...data,
                    cryptoFrom: data.cryptoFrom,
                    toCount: value * data.fromCount,
                    [field]: data[field],
                });
            }
        });

        AMMPoolService.calculateRateAfterTrade({
            asset1: getAssetID(data.cryptoFrom),
            asset2: getAssetID(data.cryptoTo),
            amountToSwap: 10000,
            amm: selectedPool?.address,
        }).then((toCount) => {
            setBaseRate(toCount / 10000);
        });
    });

    const handleExchangeSelected = useEffectiveCallback((data: TradeData, field) => {
        if (data.fromCount < 0) {
            setTradeData({
                ...data,
                cryptoFrom: data.cryptoFrom,
                toCount: 0,
            });
            return;
        }

        calculateRateAfterTrade(data, field);
    });

    const handleExchangeFromSelected = useEffectiveCallback((data: TradeData) => {
        handleExchangeSelected(data, 'cryptoFrom');
    });

    const handleExchangeToSelected = useEffectiveCallback((data: TradeData) => {
        handleExchangeSelected(data, 'cryptoTo');
    });

    const { trade } = useTrade();

    useEffect(() => {
        if (activeToOption && activeToOption.type !== tradeData.cryptoTo) {
            setTradeData({
                ...tradeData,
                cryptoTo: activeToOption.type,
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeToOption, tradeData]);

    useEffect(() => {
        calculateRateAfterTrade(tradeData);
        if (selectedPool?.address) {
            AMMPoolService.getAssetToAssetPrice(
                getAssetID(tradeData.cryptoFrom),
                getAssetID(tradeData.cryptoTo),
                selectedPool?.address || '',
            ).then((realRate) => {
                setTradeData({
                    ...tradeData,
                    toCount: realRate * tradeData.fromCount,
                });
            });
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [minToReceivePercentage, setMinToReceivePercentage] = useState(-1);

    const minimumToReceive = tradeData.toCount - tradeData.toCount * (Math.abs(Number(minToReceivePercentage)) / 100);

    const onTrade = useEffectiveCallback(async () => {
        await trade(
            getAssetID(tradeData.cryptoTo),
            Math.ceil(minimumToReceive * DECIMALS[tradeData.cryptoTo]),
            Math.ceil(tradeData.fromCount * DECIMALS[tradeData.cryptoFrom]),
            getAssetID(tradeData.cryptoFrom),
            selectedPool?.address || '',
        );
        refetch();
    });

    const disabled = tradeData.cryptoFrom === tradeData.cryptoTo || tradeData.fromCount <= 0;
    const priceImpact = (baseRate / (minimumToReceive / tradeData.fromCount)) * 100 - 100;

    return (
        <Modal
            isShown={isOpen}
            onClose={closeModal}
            className={`${classes.content} swal-modal-bg-xmas`}
            overlayClassName={classes.overlay}
        >
            <Title className={classes.title}>
                <Trans ns="PoolPage" i18nKey="trade_modal.title" />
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
            <Button className={classes.button} fluid color="default" onClick={onTrade} disabled={disabled || !isAuth}>
                <Trans ns="PoolPage" i18nKey="trade_modal.submit" />
            </Button>
            <Footer
                receiveCurrency={tradeData.cryptoTo}
                priceImpact={priceImpact}
                minimumToReceive={minimumToReceive}
                minToReceivePercentage={minToReceivePercentage}
                setMinToReceivePercentage={setMinToReceivePercentage}
            />
        </Modal>
    );
};

export default TradeModal;
