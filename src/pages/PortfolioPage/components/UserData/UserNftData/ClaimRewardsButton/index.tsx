import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import { IDuckDetailsLocked } from '$shared/types/ducks';
import { AllAnimalProps, AnimalCalls, AnimalType } from '$shared/types/animals';
import { int, singularize } from '$shared/utils';

import Button from '$/components/common/Button';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import useTurtleFarmingStats from '$/pages/TurtlePage/hooks/useFarmingStats';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import { claimedNftsIdAtom, nftsAtom } from '$/pages/PortfolioPage/utils/atoms';

interface IButtonStats {
    className?: string;
}

const ClaimRewardsButton = ({ className }: IButtonStats): JSX.Element | null => {
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const [, , , animal, tab] = pathname.split('/');
    const { data: availableToClaim = int(0) } = useTurtleFarmingStats();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const nfts = useRecoilValue(nftsAtom) as AllAnimalProps[];
    const setClaimedNftsId = useSetRecoilState(claimedNftsIdAtom);

    if (!Array.isArray(nfts)) return null;

    const nftsOnFarming = nfts.filter((nft) => nft.onFarming);
    const nftsForClaim = nftsOnFarming
        .filter((nft) => {
            if (nft.farmingParams && 'toClaim' in nft.farmingParams && nft.farmingParams.toClaim) {
                return nft.farmingParams.toClaim > 0;
            }
            const duck = nft as IDuckDetailsLocked;
            if (tab.includes('vegg') && duck.veggFarmingParams && duck.veggFarmingParams.toClaim) {
                return duck.veggFarmingParams.toClaim > 0;
            }

            return (
                nft.farmingParams &&
                Object.values(nft.farmingParams).some(
                    (item) =>
                        typeof item === 'object' &&
                        item !== null &&
                        'toClaim' in item &&
                        typeof (item as { toClaim: number }).toClaim === 'number' &&
                        (item as { toClaim: number }).toClaim > 0,
                )
            );
        })
        .slice(0, 7);

    const farmingType =
        tab === 'vegg-farming' ? undefined : (singularize(animal).toUpperCase() as AnimalType | undefined);

    const onClaimRewards = async () => {
        try {
            await authService.massClaimRewards(authType, extraFee, nftsForClaim, farmingType);
            showSuccessMessage(t, 'portfolio.successfully_claimed_asset', {
                asset: farmingType === undefined ? 'VEGG' : AnimalCalls[farmingType].farmingAsset,
            });
            const assetsIds = nftsForClaim.map((nft) => nft.assetId).join();
            setClaimedNftsId(assetsIds);
        } catch (err) {
            transactionService.handleException(err, ({ message }) => showErrorMessage(t, message, err));
        }
    };

    const onClaimRewardsTurtle = async () => {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.turtleFarmingClaim,
            authType,
            extraFee,
        );
        await waitForTransaction();
    };

    return (
        <>
            {tab.includes('farming') && animal !== 'turtles' && (
                <Button
                    disabled={nftsForClaim.length === 0}
                    color="yellow"
                    className={className}
                    onClick={onClaimRewards}
                >
                    {t('portfolio.claim_reward')}
                </Button>
            )}
            {tab.includes('farming') && animal === 'turtles' && (
                <Button
                    disabled={availableToClaim === 0}
                    color="yellow"
                    className={className}
                    onClick={onClaimRewardsTurtle}
                >
                    {t('portfolio.claim_reward')}
                </Button>
            )}
        </>
    );
};

export default ClaimRewardsButton;
