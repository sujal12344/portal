import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { useQueryClient } from '@tanstack/react-query';

import { IDuckDetailsLocked } from '$shared/types/ducks';
import { AllAnimalProps, AnimalCalls, AnimalType } from '$shared/types/animals';
import { int, singularize } from '$shared/utils';

import Button from '$/components/common/Button';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import useTurtleFarmingStats from '../../../../hooks/useTurtleFarmingStats';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import { claimedNftsIdAtom, isPortfolioFetchedAtom, nftsAtom } from '$/pages/PortfolioPage/utils/atoms';
import { useEffect, useState } from 'react';
import { PortfolioClassRoutesNames } from '$/pages/PortfolioPage/utils/types';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import Tooltip from '$/components/common/Tooltip';
import { toAsset } from '$shared/domain/amounts';
interface IButtonStats {
    className?: string;
}

const ClaimRewardsButton = ({ className }: IButtonStats): JSX.Element | null => {
    const { t } = useTranslation('PortfolioPage');
    const { pathname } = useLocation();
    const [, , , animal, tab] = pathname.split('/');
    const { data: availableToClaim = int(0), refetch: refetchTurtleStats } = useTurtleFarmingStats();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const isFetched = useRecoilValue(isPortfolioFetchedAtom);
    const [isClaiming, setIsClaiming] = useState(false);
    const nfts = useRecoilValue(nftsAtom) as AllAnimalProps[];
    const setClaimedNftsId = useSetRecoilState(claimedNftsIdAtom);
    const setNfts = useSetRecoilState(nftsAtom);
    const setIsPortfolioFetched = useSetRecoilState(isPortfolioFetchedAtom);
    const queryClient = useQueryClient();
    const [nftsToClaim, setNftsToClaim] = useState<never[] | AllAnimalProps[]>([]);
    const MINIMUM_TO_CLAIM_ASSETS = 0.02;
    const isAnimalPage =
        Array.isArray(nfts) &&
        (Object.values(PortfolioClassRoutesNames) as string[]).includes(animal) &&
        animal !== PortfolioClassRoutesNames.DUCKLINGS;

    const nftsForClaim = () => {
        if (!isAnimalPage || (isAnimalPage && !isFetched)) return [];
        const toClaimNfts = nfts
            .filter((nft) => {
                if (nft.onFarming && !tab.includes('vegg')) {
                    if (nft.farmingParams && 'toClaim' in nft.farmingParams && nft.farmingParams.toClaim) {
                        return toAsset(nft.farmingParams.toClaim, 'EGG') > MINIMUM_TO_CLAIM_ASSETS;
                    }

                    if (animal === PortfolioClassRoutesNames.MUTANTS) {
                        return (
                            nft.farmingParams &&
                            Object.entries((nft as unknown as IMutantDetailsLocked).farmingParams).some(
                                ([key, value]) => {
                                    if (key === 'FEED') {
                                        return (value as { toClaim: number }).toClaim > 1;
                                    }
                                    if (key === 'SPICE') {
                                        return (
                                            toAsset((value as { toClaim: number }).toClaim, 'SPICE') >
                                            MINIMUM_TO_CLAIM_ASSETS
                                        );
                                    }
                                    return (
                                        toAsset((value as { toClaim: number }).toClaim, 'EGG') > MINIMUM_TO_CLAIM_ASSETS
                                    );
                                },
                            )
                        );
                    }
                } else if ('onFarmingVegg' in nft && nft.onFarmingVegg) {
                    const duck = nft as IDuckDetailsLocked;
                    if (tab.includes('vegg') && duck.veggFarmingParams && duck.veggFarmingParams.toClaim) {
                        return toAsset(duck.veggFarmingParams.toClaim, 'EGG') > MINIMUM_TO_CLAIM_ASSETS;
                    }
                }
            })
            .slice(0, 7);
        setNftsToClaim(toClaimNfts);
    };

    useEffect(() => {
        nftsForClaim();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [nfts, tab, isFetched]);

    const onClaimRewards = async () => {
        const farmingType =
            tab === 'on-vegg-farming' ? undefined : (singularize(animal).toUpperCase() as AnimalType | undefined);
        try {
            setIsClaiming(true);
            const txs = await authService.massClaimRewards(authType, extraFee, nftsToClaim, farmingType);
            showSuccessMessage(t, 'successfully_claimed_asset', {
                asset: farmingType === undefined ? 'vEGG' : AnimalCalls[farmingType].farmingAsset,
            });
            await transactionService.waitForMultipleTxs(txs.map((tx) => tx.id));
            const assetsIds = nftsToClaim.map((nft) => nft.assetId).join();
            setClaimedNftsId(assetsIds);

            // Invalidate all relevant queries
            await queryClient.invalidateQueries();

            // Reset portfolio state to trigger refetch
            setIsPortfolioFetched(false);
            setNfts([]);

            // Force refetch of NFTs
            setTimeout(() => {
                setIsPortfolioFetched(true);
            }, 100);
        } catch (err) {
            transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
        } finally {
            setIsClaiming(false);
        }
    };

    const onClaimRewardsTurtle = async () => {
        try {
            setIsClaiming(true);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.turtleFarmingClaim,
                authType,
                extraFee,
            );
            await waitForTransaction();

            // Invalidate all queries
            await queryClient.invalidateQueries();

            // Refetch turtle stats
            await refetchTurtleStats();
        } catch (err) {
            transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
        } finally {
            setIsClaiming(false);
        }
    };

    if (!isAnimalPage) return null;

    const ClaimButton = (
        <Button
            disabled={
                animal === 'turtles' ? availableToClaim === 0 : nftsToClaim.length === 0 || !isFetched || isClaiming
            }
            color="yellow"
            className={className}
            onClick={animal === 'turtles' ? onClaimRewardsTurtle : onClaimRewards}
        >
            {animal === 'turtles' ? t('claim_rewards_turtle') : t('claim_rewards')}
        </Button>
    );

    return (
        <Tooltip position="top" isHideTooltip={animal === 'turtles'} target={ClaimButton}>
            {t('claim_btn_warning', { value: MINIMUM_TO_CLAIM_ASSETS })}
            {tab.includes('mutants') && t('claim_btn_warning_feed')}
        </Tooltip>
    );
};

export default ClaimRewardsButton;
