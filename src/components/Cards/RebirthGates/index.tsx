import { FC, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import ROUTES from '$/constants/routes';

import { Card } from '../Card';
import gates from './img/rebirth_gate.svg';
import st from './RebirthGates.module.scss';
import helperService from '$/services/api/helper';
import rebirthService from '$/services/api/rebirth';
import useAuth from '$/hooks/useAuth';
import { IArtefactV2, ILastBlockHeader, RebirthProps } from '$shared/types';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import { showSuccessMessage } from '$/services/utils';
import rebirthTurtleService from '$/services/api/rebirth-turtle/instance';
import rebirthCanineService from '$/services/api/rebirth-canine/instance';
import rebirthFelineService from '$/services/api/rebirth-feline/instance';
import rebirthEagleService from '$/services/api/rebirth-eagle/instance';
import RebirthPreview from '$/pages/RebirthPage/RebirthPreview/RebirthPreview';
import Button from '$/components/common/Button';
import artefactService from '$/services/api/artefact';
import HweraseModal from '$/pages/RebirthPage/HweraseModal/HweraseModal';
import withReactContent from 'sweetalert2-react-content';
import Swal from 'sweetalert2';

interface IProps {
    assetId: string;
    animalType: AnimalType;
    onRebirthClaim: () => void;
}

const animalRebirthService = {
    services: {
        [AnimalType.DUCKS]: rebirthService,
        [AnimalType.TURTLES]: rebirthTurtleService,
        [AnimalType.CANINES]: rebirthCanineService,
        [AnimalType.FELINES]: rebirthFelineService,
        [AnimalType.EAGLES]: rebirthEagleService,
    },
    rebirthType: {
        [AnimalType.DUCKS]: 'rebirth-duck',
        [AnimalType.TURTLES]: 'rebirth-turtle',
        [AnimalType.CANINES]: 'rebirth-canine',
        [AnimalType.FELINES]: 'rebirth-feline',
        [AnimalType.EAGLES]: 'rebirth-eagle',
    },
};

const RebirthGates: FC<IProps> = ({ assetId, animalType, onRebirthClaim }) => {
    const { t } = useTranslation(['ArtefactsTypes', 'translations'], { nsMode: 'fallback' });
    const path = ROUTES[`REBIRTH_${animalType}`];
    const { userAddress, authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);
    const [lastBlock, setLastBlock] = useState<ILastBlockHeader | null>(null);
    const [rebirth, setRebirth] = useState<RebirthProps | null>(null);
    const [canBeClaimed, setCanBeClaimed] = useState(false);
    const [footerText, setFooterText] = useState<string>(t('common.loading'));
    const [footerLocked, setFooterLocked] = useState(false);
    const [claimInProgress, setClaimInProgress] = useState(false);
    const [openHweraseModal, setOpenHweraseModal] = useState(false);
    const [hwerase, setHwerase] = useState<IArtefactV2 | null>(null);

    const claimRebirth = async (artefactId?: string, code?: string, giftDouble: boolean = false) => {
        if (!rebirth || !canBeClaimed || !userAddress) return;
        try {
            setClaimInProgress(true);
            const { waitForTransaction } = giftDouble
                ? await transactionService.invokeAuthService(
                      authService.finishRebirthDouble,
                      authType,
                      rebirth.initTx,
                      artefactId,
                      extraFee,
                      animalType,
                  )
                : await transactionService.invokeAuthService(
                      authService.finishRebirth,
                      authType,
                      rebirth.initTx,
                      extraFee,
                      animalType,
                      artefactId,
                      code,
                  );
            openSwalWrapper(SwalType.ClaimLoader);
            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();
            const rebirthData = await animalRebirthService.services[animalType].getRebirthByAssetOnAddress(
                userAddress,
                assetId,
            );
            if (rebirthData?.win) {
                const animalName = singularize(t(`animals.${animalType?.toLocaleLowerCase()}s`));
                openSwalWrapper(SwalType.Simple, {
                    title: `Congratulations! Your ${animalName} rebirth gave you:`,
                    html: (
                        <RebirthPreview
                            prize={rebirthData?.win}
                            rebirthDetails={rebirthData}
                            rebirthType={animalRebirthService.rebirthType[animalType]}
                            giftDouble={giftDouble}
                        />
                    ),
                    customClass: { popup: st.rebirthPreviewSwal },
                    confirmButtonText: t('common.close'),
                });
                onRebirthClaim();
                setOpenHweraseModal(false);
            }
        } catch (error) {
            console.error('Error claiming rebirth:', error);
        } finally {
            setClaimInProgress(false);
            setFooterLocked(false);
        }
    };

    const fetchItems = useCallback(async () => {
        if (!rebirth) return { hwRescue: undefined, giftDouble: undefined, hwErase: undefined };
        try {
            const userItems = await artefactService.fetchUserArtefacts(userAddress, true);
            const hwRescue = userItems.find((item) => item.name === 'ART-HWRESCUE');
            const giftDouble = userItems.find((item) => item.name === 'ART-GIFT_DOUBL');
            const hwErase = userItems.find((item) => item.name === 'ART-HWERASE');
            if (hwErase) setHwerase(hwErase);
            return { hwRescue, giftDouble, hwErase };
        } catch (error) {
            console.error('Error fetching user items:', error);
            return { hwRescue: undefined, giftDouble: undefined, hwErase: undefined };
        }
    }, [rebirth, userAddress]);

    const openClaimOptions = async () => {
        setCanBeClaimed(false);
        setFooterLocked(true);
        setFooterText(t('common.loading'));
        setClaimInProgress(false);
        const { hwRescue, giftDouble, hwErase } = await fetchItems();

        if (!hwErase && !giftDouble && !hwRescue) {
            setClaimInProgress(true);
            claimRebirth();
            return;
        }

        const swal = withReactContent(Swal);
        const result = await swal.fire({
            title: t('common.select'),
            html: (
                <div className={st.claimOptions}>
                    <Button
                        className={st.claimButton}
                        onClick={async () => {
                            setClaimInProgress(true);
                            claimRebirth();
                        }}
                        shape="rounded"
                    >
                        {t('rebirth.claim_btn_text')}
                    </Button>
                    <Button
                        className={st.claimButton}
                        disabled={!giftDouble}
                        onClick={async () => {
                            setClaimInProgress(true);
                            claimRebirth(giftDouble?.assetId, undefined, true);
                        }}
                        shape="rounded"
                    >
                        {t('rebirth.claim_using')}
                        {t(`art_gift_doubl.title`)}
                    </Button>
                    <Button
                        className={st.claimButton}
                        disabled={!hwRescue}
                        onClick={async () => {
                            setClaimInProgress(true);
                            claimRebirth(hwRescue?.assetId);
                        }}
                        shape="rounded"
                    >
                        {t('rebirth.claim_using')}
                        {t(`art_hwrescue.title`)}
                    </Button>
                    <Button
                        className={st.claimButton}
                        disabled={!hwErase}
                        shape="rounded"
                        onClick={() => {
                            setOpenHweraseModal(true);
                            swal.close();
                        }}
                    >
                        {t('rebirth.claim_using')}
                        {t(`art_hwerase.title`)}
                    </Button>
                </div>
            ),
            confirmButtonText: t('common.close'),
        });
        setCanBeClaimed(true);
        if (!claimInProgress && !openHweraseModal) {
            setFooterLocked(false);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const lastBlock = await helperService.getBlockchainLastBlockHeader();
                const rebirth = await animalRebirthService.services[animalType].getRebirthByAssetOnAddress(
                    userAddress,
                    assetId,
                );
                if (!rebirth || !lastBlock) return;

                setLastBlock(lastBlock);
                setRebirth(rebirth);

                const canClaimByBlock = lastBlock.height >= rebirth.finishBlock;
                const rawBlocksRemaining = Math.max(rebirth.finishBlock - lastBlock.height, 0);
                const adjustedBlocksRemaining = rawBlocksRemaining > 0 ? rawBlocksRemaining + 1 : 0;
                const remaining = adjustedBlocksRemaining * 60;
                setSecondsRemaining(remaining);
                setCanBeClaimed(canClaimByBlock || remaining <= 0);

                if (!footerLocked) {
                    const rebirthText = `${t('rebirth.progress', {
                        animalType: singularize(t(`animals.${animalType.toLocaleLowerCase()}s`)),
                    })}`;
                    const timer = `~${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
                    setFooterText(`${rebirthText} ${timer}`);
                }
            } catch (error) {
                console.error('Error fetching rebirth data:', error);
            }
        };
        fetchData();
    }, [assetId, userAddress, animalType, t, footerLocked]);

    useEffect(() => {
        if (!rebirth?.finishBlock || !lastBlock || canBeClaimed) return;

        const TARGET_BLOCK = rebirth.finishBlock;
        const initialBlocksRemaining = Math.max(TARGET_BLOCK - lastBlock.height, 0);
        const adjustedBlocksRemaining = initialBlocksRemaining > 0 ? initialBlocksRemaining + 1 : 0;
        let secondsCounter = adjustedBlocksRemaining * 60;
        let refetchInterval = 120;

        // Initialize
        setSecondsRemaining(secondsCounter);
        if (!footerLocked) {
            const rebirthText = `${t('rebirth.progress', {
                animalType: singularize(t(`animals.${animalType.toLocaleLowerCase()}s`)),
            })}`;
            const timer = `~${Math.floor(secondsCounter / 60)}:${String(secondsCounter % 60).padStart(2, '0')}`;
            setFooterText(`${rebirthText} ${timer}`);
        }

        const interval = setInterval(async () => {
            try {
                secondsCounter--;
                refetchInterval--;

                setSecondsRemaining(Math.max(secondsCounter, 0));
                if (!footerLocked) {
                    const rebirthText = `${t('rebirth.progress', {
                        animalType: singularize(t(`animals.${animalType.toLocaleLowerCase()}s`)),
                    })}`;
                    const timer = `~${Math.floor(secondsCounter / 60)}:${String(secondsCounter % 60).padStart(2, '0')}`;
                    setFooterText(`${rebirthText} ${timer}`);
                }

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
    }, [rebirth, lastBlock, t, animalType, assetId, canBeClaimed, footerLocked]);

    const buttonText = footerLocked
        ? footerText
        : !canBeClaimed
          ? footerText
          : t('rebirth.claim_rebirth', { animalType: singularize(t(`animals.${animalType.toLocaleLowerCase()}s`)) });

    return (
        <>
            <Card
                cover={<img src={gates} alt={t('rebirth.gates')} />}
                coverClassName={st.imageContainer}
                to={generatePath(path, { nftId: assetId })}
                footer={{
                    text: buttonText,
                    className: st.button,
                    onClick: openClaimOptions,
                    disabled: !canBeClaimed || footerLocked || claimInProgress,
                }}
                background="#363B46"
            />
            {openHweraseModal && (
                <HweraseModal
                    isOpen={openHweraseModal}
                    onClose={() => setOpenHweraseModal(false)}
                    hweraseId={hwerase?.assetId ?? ''}
                    animalType={animalType}
                    finishRebirth={claimRebirth}
                />
            )}
        </>
    );
};

export default RebirthGates;
