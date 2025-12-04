import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import ROUTES from '$/constants/routes';
import artefactService from '$/services/api/artefact';
import helperService from '$/services/api/helper';
import shakeItService from '$/services/api/shakeIt';
import useAuth from '$/hooks/useAuth';
import { ILastBlockHeader } from '$shared/types';
import { ShakesItProps } from '$shared/types/shakesIt';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import { showSuccessMessage } from '$/services/utils';
import ShakeItPreview from '$/pages/ShakeItPage/ShakeItPreview/ShakeItPreview';

import { Card } from '../Card';
import st from './ShakeItGates.module.scss';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

interface IProps {
    assetId: string;
    type: string;
    onShakeItClaim?: () => void;
}

const ShakeItGates: FC<IProps> = ({ assetId, type, onShakeItClaim }) => {
    const { t } = useTranslation(['ShakeItPage', 'translations'], { nsMode: 'fallback' });
    const { userAddress, authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const shakeableItemImg = artefactService.getItemImage(type);
    const [canBeClaimed, setCanBeClaimed] = useState(false);
    const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);
    const [shakeIt, setShakeIt] = useState<ShakesItProps | null>(null);
    const [lastBlock, setLastBlock] = useState<ILastBlockHeader | null>(null);
    const [claimInProgress, setClaimInProgress] = useState(false);

    const isXmasEnabled = useFeatureFlag('XMAS_ENABLED');
    let background = st.defaultBackground;

    switch (type) {
        case 'ART-SKELETON':
            background = isXmasEnabled ? st.snowGlbeContainer : st.skeletonContainer;
            break;
        case 'ART-SNW_GLBES':
            background = st.snowGlbeContainer;
            break;
    }
    //implementing timer for shake it too
    useEffect(() => {
        const fetchData = async () => {
            try {
                const lastBlock = await helperService.getBlockchainLastBlockHeader();
                const shakeIt = await shakeItService.getShakeItByAssetOnAddress(userAddress, assetId);

                if (!shakeIt || !lastBlock || !shakeIt.finishBlock) return;

                setLastBlock(lastBlock);
                setShakeIt(shakeIt);

                const canClaimByBlock = lastBlock.height >= shakeIt.finishBlock;
                const rawBlocksRemaining = Math.max(shakeIt.finishBlock - lastBlock.height, 0);
                const adjustedBlocksRemaining = rawBlocksRemaining > 0 ? rawBlocksRemaining + 1 : 0;
                const remaining = adjustedBlocksRemaining * 60;
                setSecondsRemaining(remaining);
                setCanBeClaimed(canClaimByBlock || remaining <= 0);
            } catch (error) {
                console.error('Error fetching shake it data:', error);
            }
        };
        fetchData();
    }, [assetId, userAddress]);

    useEffect(() => {
        if (!shakeIt?.finishBlock || !lastBlock || canBeClaimed) return;

        const TARGET_BLOCK = shakeIt.finishBlock;
        const initialBlocksRemaining = Math.max(TARGET_BLOCK - lastBlock.height, 0);
        const adjustedBlocksRemaining = initialBlocksRemaining > 0 ? initialBlocksRemaining + 1 : 0;
        let secondsCounter = adjustedBlocksRemaining * 60;
        let refetchInterval = 120;

        setSecondsRemaining(secondsCounter);

        const interval = setInterval(async () => {
            try {
                secondsCounter--;
                refetchInterval--;

                setSecondsRemaining(Math.max(secondsCounter, 0));

                if (secondsCounter <= 0) {
                    setCanBeClaimed(true);
                    clearInterval(interval);
                    return;
                }

                if (refetchInterval <= 0) {
                    const currentBlock = await helperService.getBlockchainLastBlockHeader();
                    setLastBlock(currentBlock);
                    if (currentBlock.height >= TARGET_BLOCK) {
                        setCanBeClaimed(true);
                        clearInterval(interval);
                        return;
                    }
                    refetchInterval = 30;
                }
            } catch (_) {}
        }, 1000);

        return () => clearInterval(interval);
    }, [shakeIt, lastBlock, canBeClaimed]);

    const claimShakeIt = async () => {
        if (!shakeIt || !canBeClaimed || !userAddress) return;
        try {
            setClaimInProgress(true);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishShakeIt,
                authType,
                shakeIt.initTx,
                extraFee,
            );
            openSwalWrapper(SwalType.ClaimLoader);
            showSuccessMessage(t, 'finished');
            await waitForTransaction();

            const shakeItResult = await shakeItService.getShakeItByAssetOnAddress(userAddress, assetId);
            if (shakeItResult) {
                const swal = withReactContent(Swal);
                openSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
                    html: <ShakeItPreview shakeItResult={shakeItResult} />,
                    confirmButtonText: 'Close',
                });
                if (onShakeItClaim) {
                    onShakeItClaim();
                }
            }
        } catch (error) {
            console.error('Error claiming shake it:', error);
        } finally {
            setClaimInProgress(false);
        }
    };

    const handleFooterClick = () => {
        if (canBeClaimed && !claimInProgress) {
            claimShakeIt();
        }
    };

    const getFooterText = () => {
        if (canBeClaimed) {
            return t('claim_rewards');
        }
        if (secondsRemaining !== null && secondsRemaining > 0) {
            const timer = `~${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, '0')}`;
            return `${t('progress')} ${timer}`;
        }
        return t('progress');
    };

    return (
        <Card
            cover={<img src={shakeableItemImg} alt={t('globe')} />}
            coverClassName={st.imageContainer}
            className={background}
            to={generatePath(ROUTES.SHAKEIT, { nftId: assetId })}
            footer={{
                text: getFooterText(),
                className: st.footerContainer,
                disabled: !canBeClaimed || claimInProgress,
                onClick: handleFooterClick,
            }}
        />
    );
};

export default ShakeItGates;
