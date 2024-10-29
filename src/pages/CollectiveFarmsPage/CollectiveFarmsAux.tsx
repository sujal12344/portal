import { FC, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CardColumns } from 'reactstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { waitForTx } from '@waves/waves-transactions';

import { ASSET, Assets } from '$shared/constants';
import { getAssetID } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';

import { NODE_URL } from '$/constants';
import AMMPoolService from '$/services/api/AMM-pool';
import collectiveFarmService from '$/services/api/collective-farm';
import ducksService from '$/services/api/ducks';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authService } from '$/services/authentication';
import { shuffle } from '$/services/utils';

import useBuyWithCrypto from '../Pool/hooks';
import useAMMTokens from '../Pool/hooks/useAMMTokens';
import useTrade from '../Pool/hooks/useTrade';
import { TradeData } from '../Pool/types';
import getExchangeRate from '../Pool/utils';
import CollectiveFarmCard, { ICollectiveFarmType } from './components/CollectiveFarmCard';
import InvestAmount from './components/InvestAmount';

interface IProps {
    loaded: boolean | undefined;
    collectiveFarms: ICollectiveFarmType[];
    auth: { address: string; type: string } | null;
    errorInAmount: string | null;
    setReturnUrlPath: ({ returnUrlPath }) => void;
    setAmountToInvest: (amount: string) => { valid: boolean; value: number; error: string };
    setUpdatePageData: (loaded: boolean, collectiveFarms) => void;
}

const SwalWithReact = withReactContent(Swal);

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
const CollectiveFarmAux: FC<IProps> = ({
    loaded,
    collectiveFarms,
    auth,
    errorInAmount,
    setReturnUrlPath,
    setAmountToInvest,
    setUpdatePageData,
}) => {
    const { trade } = useTrade();
    const { t } = useTranslation();
    const { tradeData, setTradeData } = useBuyWithCrypto();
    const [currentFarm, setFarm] = useState<ICollectiveFarmType | null>(null);
    const [executeInvest, setIsInvest] = useState(true);
    const [keyToAvoidUpdateTwice, setKey] = useState(false);
    const AMMTokens = useAMMTokens();
    const CF_STRING = 'CF TOKENS';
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
            });
        },
        [cfPool?.address, getAssetName, setTradeData, tradeData],
    );

    const simulateTrade = (tradeData: TradeData): number => getExchangeRate(tradeData);

    const executeTrade = useCallback(
        async (eggAmount, amount: number): Promise<number> => {
            const integerValue = amount * DECIMALS[tradeData.cryptoTo];
            const minimumToReceive = eggAmount / DECIMALS[tradeData.cryptoFrom];
            trade(
                getAssetID(tradeData.cryptoFrom),
                minimumToReceive,
                integerValue,
                getAssetID(tradeData.cryptoTo),
                cfPool?.address || '',
            );
            return amount;
        },
        [cfPool?.address, trade, tradeData.cryptoFrom, tradeData.cryptoTo],
    );

    const updatePageData = useCallback(async () => {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let collectiveFarms: any[] = await collectiveFarmService.getActiveCollectiveFarms();
            const rewardsByCollectiveFarmMap = new Map<string, number>();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const paymentsByCollectiveFarms = new Map<string, any[]>();
            const balancesMap = new Map<string, number>();
            if (auth && auth.address) {
                const collectiveFarmRewards = await collectiveFarmService.getCollectiveFarmRewards(auth.address);
                const payments = await collectiveFarmService.getCollectiveFarmRewards(auth.address);
                collectiveFarmRewards.forEach((item) => {
                    rewardsByCollectiveFarmMap.set(item.meta.collectiveFarm, item.totalEarned);
                });
                const balances = await pricesAndBalanceService.getAssetBalances(auth.address);
                balances.forEach((asset) => {
                    balancesMap.set(asset.assetId, asset.balance);
                });
                payments.forEach((payment) => {
                    const currentValue = paymentsByCollectiveFarms.get(payment.collectiveFarm) || [];
                    paymentsByCollectiveFarms.set(payment.collectiveFarm, currentValue.concat([payment]));
                });
            }

            collectiveFarms = shuffle(
                collectiveFarms.map((farm) => {
                    const userBalance = balancesMap.get(farm.shareAssetId) || 0;
                    if (auth && auth.address) {
                        // eslint-disable-next-line no-param-reassign
                        farm.user = {
                            shareTokens: userBalance,
                            totalEarned: rewardsByCollectiveFarmMap.get(farm.contract) || '',
                            sharePercentage: ((userBalance / farm.totalLiquidity) * 100).toFixed(3),
                        };
                        // eslint-disable-next-line no-param-reassign
                        farm.payments = paymentsByCollectiveFarms.get(farm.contract);
                    }
                    // eslint-disable-next-line no-param-reassign
                    farm.ducks = {
                        capitalization: '...',
                        eggProduction: '...',
                        apy: '...',
                        numberOfDucks: '...',
                        eggBalance: '...',
                        wavesBalance: '...',
                    };
                    return farm;
                }),
            );

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedCollectiveFarms: any = [];
            for (const farm of collectiveFarms) {
                // eslint-disable-next-line no-await-in-loop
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
    }, [auth, setUpdatePageData]);

    const handleInvest = useCallback(
        (amount: number, address: string, farmName: string) => {
            authService.investEggInCollectiveFarm(auth ? auth.type : '', address, amount).then(async (res) => {
                if (typeof res === 'string') {
                    try {
                        // eslint-disable-next-line no-param-reassign
                        res = JSON.parse(res);
                    } catch (e) {
                        console.error(e);
                    }
                }
                await waitForTx(res.id, { apiBase: NODE_URL });
                Swal.fire({
                    title: t(`collective_farms.invested_title`),
                    text: t(`collective_farms.invested_text`, {
                        farmName,
                        amount: (amount / 1e8).toFixed(8),
                    }),
                    icon: 'success',
                    customClass: {
                        container: 'swal-modal-footer-blue-center',
                        popup: 'pl-2 pr-2 pt-2 pb-4',
                    },
                });
            });
        },
        [auth, t],
    );

    const swalFireObj = useCallback(
        (farmName: string, contract: string, sharedAssetId: string, isInvest: boolean) =>
            SwalWithReact.fire({
                title: isInvest ? t(`collective_farms.invest_in`, { farmName }) : t(`collective_farms.trade_in`),
                html: <InvestAmount errorInAmount={errorInAmount || ''} />,
                input: 'number',
                inputAttributes: {
                    autocapitalize: 'off',
                    placeholder: t(`collective_farms.invest_modal_placeholder`),
                    step: `${1 / 1e8}`,
                },
                showCloseButton: true,
                confirmButtonText: isInvest ? t(`collective_farms.invest`) : t(`collective_farms.trade`),
                showLoaderOnConfirm: true,
                customClass: {
                    container: 'swal-modal-footer-blue-center',
                    popup: 'pl-2 pr-2 pt-2 pb-4',
                },
                preConfirm: (amount: string) => {
                    const result = setAmountToInvest(amount);
                    const { value, valid, error } = result;
                    // debugger;
                    if (valid) {
                        return {
                            isConfirmed: true,
                            value,
                        };
                    }
                    Swal.showValidationMessage(error || 'Unknown error');
                },
                didOpen: () => {
                    const inputElement = Swal.getInput();
                    if (inputElement) {
                        inputElement.addEventListener('input', (event) => {
                            const amount = (event.target as HTMLInputElement).value;
                            if (amount.length > 1 && amount.split('')[0] === '0') {
                                const splited = amount.split('.');
                                const [firstPart, ...rest] = splited;
                                const formattedFirstPart = `${Number(firstPart)}`;
                                inputElement.value = [formattedFirstPart, ...rest].join('.');
                            }
                            if (amount.length > 10) {
                                inputElement.value = amount.slice(0, 10);
                            }
                        });
                    }
                },
            }).then(async (res) => {
                const value = res.value || 0;
                if (res && res.value && res.isConfirmed) {
                    const ONE_EGG = 1;
                    let realAmountToInvest = value.value;
                    await updateTradeData(sharedAssetId);
                    const tradeValue = simulateTrade(tradeData);
                    if (!isInvest || (tradeValue < ONE_EGG && tradeValue > 0)) {
                        realAmountToInvest = await executeTrade(realAmountToInvest, tradeValue);
                    } else handleInvest(realAmountToInvest, contract, farmName);
                }
                await updatePageData();
            }),
        [errorInAmount, executeTrade, handleInvest, setAmountToInvest, t, tradeData, updatePageData, updateTradeData],
    );

    const investEggInCollectiveFarm = (contract: string, farm: ICollectiveFarmType, isInvest: boolean) => {
        if (!(auth && auth.address)) {
            setReturnUrlPath({
                returnUrlPath: `/login?returnUrl=${encodeURIComponent(`/collective-farms?invest=`)}${contract}`,
            });
            return;
        }
        const collectiveFarm = farm;
        if (collectiveFarm) {
            setKey(true);
            updateTradeData(collectiveFarm.shareAssetId);
            setFarm(collectiveFarm);
            setIsInvest(isInvest);
        }
    };

    useEffect(() => {
        if (currentFarm && getAssetName(currentFarm?.shareAssetId) === tradeData.cryptoTo && keyToAvoidUpdateTwice) {
            swalFireObj(currentFarm.title, currentFarm.contract, currentFarm.shareAssetId, executeInvest);
            setKey(false);
        }
    }, [currentFarm, getAssetName, keyToAvoidUpdateTwice, swalFireObj, executeInvest, tradeData, tradeData.cryptoTo]);

    return (
        <>
            {loaded && (
                <CardColumns className="three-cards xl-four-cards collective-farms__cards">
                    {collectiveFarms.map((farm) => (
                        <CollectiveFarmCard key={farm.contract} farm={farm} investEgg={investEggInCollectiveFarm} />
                    ))}
                </CardColumns>
            )}
        </>
    );
};

export default CollectiveFarmAux;
