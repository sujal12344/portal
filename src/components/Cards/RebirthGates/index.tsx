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
    const [openHweraseModal, setOpenHweraseModal] = useState(false);
    const [hwerase, setHwerase] = useState<IArtefactV2 | null>(null);

    const getSecondsRemaining = (finishBlock: number, lastBlockHeight: number, lastBlockTimestamp: number) => {
        const currentTimestamp = Date.now();
        const timeDiff = Math.ceil((currentTimestamp - lastBlockTimestamp) / 1000);
        return Math.max((finishBlock + 1 - lastBlockHeight) * 60 - timeDiff, 0);
    };

    const claimRebirth = async (artefactId?: string, code?: string, giftDouble: boolean = false) => {
        if (!rebirth || !canBeClaimed || !userAddress) return;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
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
                openSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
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
        setFooterText(t('common.loading'));
        const { hwRescue, giftDouble, hwErase } = await fetchItems();

        if (!hwErase && !giftDouble && !hwRescue) {
            claimRebirth();
            return;
        }

        const swal = withReactContent(Swal);
        await swal.fire({
            title: t('common.select'),
            html: (
                <div className={st.claimOptions}>
                    <Button className={st.claimButton} onClick={async () => claimRebirth()} shape="rounded">
                        {t('rebirth.claim_btn_text')}
                    </Button>
                    <Button
                        className={st.claimButton}
                        disabled={!giftDouble}
                        onClick={async () => claimRebirth(giftDouble?.assetId, undefined, true)}
                        shape="rounded"
                    >
                        {t('rebirth.claim_using')}
                        {t(`art_gift_doubl.title`)}
                    </Button>
                    <Button
                        className={st.claimButton}
                        disabled={!hwRescue}
                        onClick={async () => claimRebirth(hwRescue?.assetId)}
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

                const timeLeft = getSecondsRemaining(rebirth.finishBlock, lastBlock.height, lastBlock.timestamp);
                setSecondsRemaining(timeLeft);
            } catch (error) {
                console.error('Error fetching rebirth data:', error);
            }
        };
        fetchData();
    }, [assetId, userAddress, animalType]);

    useEffect(() => {
        if (!rebirth?.finishBlock || canBeClaimed) return;
        const checkBlock = async () => {
            try {
                const currentBlock = await helperService.getBlockchainLastBlockHeader();
                if (!rebirth?.finishBlock || !currentBlock) return;

                setLastBlock(currentBlock);

                const timeLeft = getSecondsRemaining(
                    rebirth.finishBlock ?? 0,
                    currentBlock.height,
                    currentBlock.timestamp,
                );
                setSecondsRemaining(timeLeft);
                setCanBeClaimed(currentBlock.height >= rebirth.finishBlock);

                const rebirthText = `${t('rebirth.progress', {
                    animalType: singularize(t(`animals.${animalType.toLocaleLowerCase()}s`)),
                })}`;

                const timer = `~${Math.floor((timeLeft ?? 0) / 60)}:${String((timeLeft ?? 0) % 60).padStart(2, '0')}`;
                setFooterText(`${rebirthText} ${timer}`);
            } catch (error) {
                console.error('Error checking block:', error);
            }
        };

        if (!rebirth?.finishBlock) return;
        checkBlock();
    }, [rebirth, t, animalType, lastBlock, secondsRemaining, canBeClaimed]);

    const buttonText = !canBeClaimed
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
                    disabled: !canBeClaimed,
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
