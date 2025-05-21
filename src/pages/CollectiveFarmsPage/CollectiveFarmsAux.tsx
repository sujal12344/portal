import { Dispatch, FC, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CardColumns, Modal, ModalBody, ModalHeader } from 'reactstrap';
import cn from 'classnames';

import { ASSET, Assets } from '$shared/constants';
import { getAssetID } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';

import AMMPoolService from '$/services/api/AMM-pool';
import ducksService from '$/services/api/ducks';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import useAuth from '$/hooks/useAuth';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';

import useBuyWithCrypto from '../Pool/hooks';
import useAMMTokens from '../Pool/hooks/useAMMTokens';
import useTrade from '../Pool/hooks/useTrade';
import getExchangeRate from '../Pool/utils';
import CollectiveFarmCard from './components/CollectiveFarmCard';
import InvestAmount from './components/InvestAmount';
import modal from './CFModal.module.scss';
import { ICollectiveFarms } from '$shared/types';
interface IProps {
    loaded: boolean | undefined;
    collectiveFarms: ICollectiveFarms[];
    errorInAmount: string | null;
    setReturnUrlPath: Dispatch<React.SetStateAction<string | null>>;
    setUpdatePageData: (loaded: boolean, collectiveFarms) => void;
}

const CollectiveFarmAux: FC<IProps> = ({
    loaded,
    collectiveFarms,
    errorInAmount,
    setReturnUrlPath,
    setUpdatePageData,
}) => {
    const { trade } = useTrade();
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { tradeData, setTradeData } = useBuyWithCrypto();
    const [currentFarm, setFarm] = useState<ICollectiveFarms | null>(null);
    const [executeInvest, setIsInvest] = useState(true);
    const [shouldInvest, setShouldInvest] = useState(true);
    const [eggValue, setEggValue] = useState<string>('');
    const AMMTokens = useAMMTokens();
    const CF_STRING = 'CF';
    const pools = AMMTokens.data;
    const cfPool = pools?.find((pool) => pool.details.name.includes(CF_STRING));

    const getAssetName = useCallback((assetId: string): keyof Assets => {
        const valueAssetsEnv = Object.values(ASSET);
        for (const assets of valueAssetsEnv) {
            const assetName = Object.keys(assets).find((key) => assets[key] === assetId);
            if (assetName) return assetName as keyof Assets;
        }
        return '' as keyof Assets;
    }, []);

    const calculateRateAfterTrade = useEffectiveCallback((data) => {
        if (cfPool?.address === undefined) return;
        AMMPoolService.calculateRateAfterTrade({
            asset1: getAssetID(data.cryptoFrom),
            asset2: getAssetID(data.cryptoTo),
            amountToSwap: data.fromCount * DECIMALS[data.cryptoFrom],
            amm: cfPool?.address,
        }).then((toCount) => {
            const value = toCount / (data.fromCount * DECIMALS[data.cryptoFrom]);
            const newData = {
                ...data,
                cryptoFrom: data.cryptoFrom,
                toCount: value * data.fromCount,
            };
            setTradeData(newData);

            setShouldInvest(getExchangeRate(newData) < 1);
        });

        AMMPoolService.calculateRateAfterTrade({
            asset1: getAssetID(data.cryptoFrom),
            asset2: getAssetID(data.cryptoTo),
            amountToSwap: 10000,
            amm: cfPool?.address,
        });
    });

    const updateTradeData = useCallback(
        async (sharedAssetId: string) => {
            AMMPoolService.getAssetToAssetPrice(
                getAssetID(tradeData.cryptoFrom),
                getAssetID(getAssetName(sharedAssetId)),
                cfPool?.address || '',
            ).then((realRate) => {
                setTradeData({
                    ...tradeData,
                    cryptoTo: getAssetName(sharedAssetId),
                    toCount: realRate * tradeData.fromCount,
                });

                calculateRateAfterTrade({
                    ...tradeData,
                    cryptoTo: getAssetName(sharedAssetId),
                    toCount: realRate * tradeData.fromCount,
                });
            });
        },
        [calculateRateAfterTrade, cfPool?.address, getAssetName, setTradeData, tradeData],
    );

    const executeTrade = useCallback(
        async (amount: number): Promise<number> => {
            const minimumToReceive = tradeData.toCount * (99 / 100); // It's 1% low
            trade(
                getAssetID(tradeData.cryptoTo),
                Math.ceil(minimumToReceive * DECIMALS[tradeData.cryptoTo]),
                Math.ceil(tradeData.fromCount * DECIMALS[tradeData.cryptoFrom]),
                getAssetID(tradeData.cryptoFrom),
                cfPool?.address || '',
            );
            return amount;
        },
        [cfPool?.address, trade, tradeData],
    );

    const updatePageData = useCallback(async () => {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedCollectiveFarms: any = [];
            for (const farm of collectiveFarms) {
                const ducks = await ducksService.fetchUserDuckOnFarming(farm.contract);
                const eggProduction = ducks.reduce((acc, duck) => acc + parseFloat(duck.eggProduction ?? '0'), 0);
                farm.ducks = {
                    numberOfDucks: ducks.length,
                    eggProduction: eggProduction.toFixed(2),
                    apy: (((eggProduction * 12) / (farm.totalLiquidity / 1e8)) * 100).toFixed(0),
                };
                updatedCollectiveFarms.push(farm);
            }
            setUpdatePageData(true, collectiveFarms);
        } catch (e) {
            console.error(`Cannot load data: `, e);
        }
    }, [setUpdatePageData, collectiveFarms]);

    const handleInvest = async (address: string, farmName: string) => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.investEggInCollectiveFarm,
                authType,
                address,
                Math.ceil(tradeData.fromCount * DECIMALS[tradeData.cryptoFrom]),
            );
            await waitForTransaction();

            showSuccessMessage(t, 'Trade successfully!');

            openSwalWrapper(SwalType.Simple, {
                title: t(`collective_farms.invested_title`),
                text: t(`collective_farms.invested_text`, {
                    farmName,
                    amount: Math.ceil(tradeData.fromCount * DECIMALS[tradeData.cryptoFrom]) / 1e8,
                }),
                icon: 'success',
                customClass: {
                    container: 'swal-modal-footer-blue-center',
                    popup: 'pl-2 pr-2 pt-2 pb-4',
                },
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    };

    const selectTransactionType = async () => {
        const ONE_EGG = 1;
        if (currentFarm) {
            const tradeValue = getExchangeRate(tradeData);
            if (!executeInvest || tradeValue > ONE_EGG) {
                await executeTrade(tradeValue);
            } else await handleInvest(currentFarm.contract, currentFarm.title);
            await updatePageData();
        }
    };

    const investEggInCollectiveFarm = (contract: string, farm: ICollectiveFarms, isInvest: boolean) => {
        if (!(authType && userAddress)) {
            setReturnUrlPath(`/login?returnUrl=${encodeURIComponent(`/collective-farms?invest=`)}${contract}`);
            return;
        }
        const collectiveFarm = farm;
        if (collectiveFarm) {
            updateTradeData(collectiveFarm.shareAssetId);
            setFarm(collectiveFarm);
            setIsInvest(isInvest);
        }
    };

    return (
        <>
            {loaded && (
                <CardColumns className="cf-card-columns-container">
                    {collectiveFarms.map((farm) => (
                        <CollectiveFarmCard key={farm.contract} farm={farm} investEgg={investEggInCollectiveFarm} />
                    ))}
                </CardColumns>
            )}
            <Modal
                isOpen={(currentFarm && getAssetName(currentFarm?.shareAssetId) === tradeData.cryptoTo) || false}
                toggle={() => setFarm(null)}
                className={modal.investContainer}
            >
                <ModalHeader toggle={() => setFarm(null)}>
                    <Title>
                        {executeInvest && shouldInvest
                            ? t(`collective_farms.invest_in`, { farmName: currentFarm?.title })
                            : t(`collective_farms.trade_in`, { farmName: currentFarm?.title })}
                    </Title>
                </ModalHeader>
                <ModalBody className={modal.body}>
                    <InvestAmount errorInAmount={errorInAmount || ''} />
                    <span
                        className={cn(modal.tradeRate, {
                            [modal.visible]: Boolean(getExchangeRate(tradeData)) && eggValue,
                        })}
                    >
                        1 {tradeData.cryptoFrom} = {Math.max(getExchangeRate(tradeData), 1)} {tradeData.cryptoTo}
                    </span>
                    <input
                        type="text"
                        className={modal.input}
                        placeholder={t(`collective_farms.invest_modal_placeholder`)}
                        maxLength={10}
                        value={eggValue}
                        onInput={(event: React.FormEvent<HTMLInputElement>) => {
                            const input = event.currentTarget;
                            let value = input.value;
                            value = value.replace(/[^0-9.]/g, '');
                            value = value.replace(/,/g, '.');
                            const parts = value.split('.');
                            if (parts.length > 2) {
                                value = `${parts[0]}.${parts.slice(1).join('')}`;
                            }
                            if (value.startsWith('.')) {
                                value = value.replace('.', '0.');
                            } else {
                                value = value.replace(/^0+/, '0');
                            }
                            input.value = value;
                            setEggValue(input.value);

                            const newData = {
                                ...tradeData,
                                fromCount: Number(input.value),
                            };

                            calculateRateAfterTrade(newData);
                        }}
                    />
                    <Button onClick={selectTransactionType} className={modal.button}>
                        {executeInvest && shouldInvest ? t(`collective_farms.invest`) : t(`collective_farms.trade`)}
                    </Button>
                </ModalBody>
            </Modal>
        </>
    );
};

export default CollectiveFarmAux;
