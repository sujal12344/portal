import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Navigate, useLocation, useParams } from 'react-router-dom';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';

import { DUCK_COLORS } from '$shared/constants';
import { ILastBlockHeader, RebirthProps } from '$shared/types';
import { AnimalType } from '$shared/types/animals';
import { capitalize, singularize } from '$shared/utils';

import Preloader from '$/components/common/Preloader';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines';
import helperService from '$/services/api/helper';
import rebirthService from '$/services/api/rebirth';
import rebirthCanineService from '$/services/api/rebirth-canine';
import rebirthFelineService from '$/services/api/rebirth-feline';
import rebirthTurtleService from '$/services/api/rebirth-turtle';
import transactionService from '$/services/api/transaction';
import turtlesService from '$/services/api/turtles';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { EDuckTabs } from '$/types/duck';
import getUrl from '$/utils/getUrl';

import RebirthPreloader from './RebirthPreloader';
import RebirthPreview from './RebirthPreview/RebirthPreview';
import './Rebirth.scss';
import HweraseModal from './HweraseModal/HweraseModal';
import { IArtefactV2 } from '$shared/types/items';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import Button from '$/components/common/Button';
import eaglesService from '$/services/api/eagles';
import { AllAnimalServices } from '$/types/animal';
import mutantsService from '$/services/api/mutants';
import rebirthEagleService from '$/services/api/rebirth-eagle';
import getGateData from '$/components/Cards/RebirthGates/hooks';

type RebirthPaths = 'rebirth-duck' | 'rebirth-turtle' | 'rebirth-canine' | 'rebirth-feline' | 'rebirth-eagle';

const RebirthPage = (): JSX.Element => {
    const [loaded, setLoaded] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [animal, setAnimal] = useState<any>(null);
    const [hideDuck, setHideDuck] = useState(false);
    const [redirectToDuck, setRedirectToDuck] = useState(false);
    const [secondsRemaining, setSecondsRemaining] = useState(0);
    const [canBeClaimed, setCanBeClaimed] = useState(false);
    const [rebirth, setRebirth] = useState<RebirthProps | undefined>();
    const [artDouble, setArtDouble] = useState<IArtefactV2 | null>(null);
    const [artHwerase, setArtHwerase] = useState<IArtefactV2 | null>(null);
    const [artHwrescue, setArtHwescue] = useState<IArtefactV2 | null>(null);
    const [claimedResult, setClaimedResult] = useState(false);
    const [hasItem, setHasItem] = useState({ double: false, hwerase: false, hwescue: false });
    const [lastBlock, setLastBlock] = useState<ILastBlockHeader | null>(null);
    const { nftId } = useParams<{ nftId: string }>();
    const [openHweraseModal, setOpenHweraseModal] = useState(false);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { gateImage, gateStoppedImage, gateBgColor } = getGateData();

    const location = useLocation();
    const path = location.pathname;
    const basePath = path.split('/')[1] as RebirthPaths;
    const animalType = basePath.split('-')[1].toUpperCase() as AnimalType;

    const { t } = useTranslation(['ArtefactsTypes', 'CommonPage'], { nsMode: 'fallback' });
    const { userAddress, authType } = useAuth();
    const { checkTaskCompletion } = useTaskCompletionCheck();

    const animalRebirthService = {
        [AnimalType.DUCKS]: rebirthService,
        [AnimalType.TURTLES]: rebirthTurtleService,
        [AnimalType.CANINES]: rebirthCanineService,
        [AnimalType.FELINES]: rebirthFelineService,
        [AnimalType.EAGLES]: rebirthEagleService,
    };

    const onCloseHweraseModal = () => {
        setOpenHweraseModal(false);
    };

    const finishRebirth = async (artefactId?: string, code?: string, giftDouble: boolean = false) => {
        if (!rebirth || !animal || !animalType) return;

        try {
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
            setClaimedResult(true);
            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();

            console.log(`[RebirthPage] ${animalType} rebirth transaction completed`);

            // Check for task completion and show popup if REBIRTH task completed
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[RebirthPage] Failed to check task completion:', error);
            }

            const rebirthData = await animalRebirthService[animalType].getRebirthByAssetOnAddress(userAddress, nftId);

            if (rebirthData && rebirthData.bonusItem && !rebirthData.win1) {
                try {
                    const bonusAssetDetails = await artefactService.fetchOneArtefactDetails(rebirthData.bonusItem);
                    if (bonusAssetDetails && bonusAssetDetails.name) {
                        rebirthData.win1 = bonusAssetDetails.name;
                        rebirthData.result1 = rebirthData.bonusItem;
                    }
                } catch (err) {
                    console.error('[Rebirth] Error fetching bonus item details:', err);
                }
            }

            if (rebirthData?.win) {
                const animalName = singularize(t(`animals.${animalType?.toLocaleLowerCase()}s`));
                openSwalWrapper(SwalType.Simple, {
                    title: `Congratulations! Your ${animalName} rebirth gave you:`,
                    html: (
                        <RebirthPreview
                            prize={rebirthData?.win}
                            rebirthDetails={rebirthData}
                            rebirthType={basePath}
                            giftDouble={giftDouble}
                        />
                    ),
                    customClass: { popup: 'rebirthPreviewSwal' },
                    confirmButtonText: t('common.close'),
                })?.then(async (value) => {
                    if (value?.isConfirmed) {
                        await new Promise((resolve) => setTimeout(resolve, 5000));
                        const pathToRedirect = getUrl(ROUTES.NEW_FARM_REBIRTH, {
                            address: userAddress,
                            tab: 'all',
                            page: 1,
                        });
                        window.location.replace(pathToRedirect);
                    } else {
                        Swal.fire(t('rebirth.congratulations'));
                    }
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    };

    const fetchAnimalInitialData = async () => {
        const serviceMap = {
            [AnimalType.DUCKS]: ducksService,
            [AnimalType.TURTLES]: turtlesService,
            [AnimalType.CANINES]: caninesService,
            [AnimalType.FELINES]: felinesService,
            [AnimalType.EAGLES]: eaglesService,
        };
        const rebirthData = await animalRebirthService[animalType].getRebirthByAssetOnAddress(userAddress, nftId);
        const animalData = await (
            serviceMap[animalType] as Exclude<AllAnimalServices, typeof mutantsService>
        ).getOneAnimalDetailsV2(nftId as string);

        setAnimal(animalData);
        setRebirth(rebirthData);
    };

    const fetchInitialData = async () => {
        if (!authType || !userAddress) {
            setRedirectToDuck(true);
            setLoaded(true);
            return;
        }

        try {
            if (!rebirth || rebirth.status === 'finish') {
                setRedirectToDuck(true);
                setLoaded(true);
                return;
            }

            const lastBlockData = await helperService.getBlockchainLastBlockHeader();
            const canBeClaimedStatus = rebirth.finishBlock ? lastBlockData.height >= rebirth.finishBlock : false;
            const items = await artefactService.fetchUserArtefacts(userAddress, true);
            const artDouble = items.filter((item) => item.name === 'ART-GIFT_DOUBL');
            const artHwerase = items.filter((item) => item.name === 'ART-HWERASE');
            const artHwrescue = items.filter((item) => item.name === 'ART-HWRESCUE');
            if (artDouble.length > 0) {
                setHasItem((prev) => ({ ...prev, double: true }));
                setArtDouble(artDouble[0]);
            }
            if (artHwerase.length > 0) {
                setHasItem((prev) => ({ ...prev, hwerase: true }));
                setArtHwerase(artHwerase[0]);
            }
            if (artHwrescue.length > 0) {
                setHasItem((prev) => ({ ...prev, hwescue: true }));
                setArtHwescue(artHwrescue[0]);
            }

            setLoaded(true);
            setLastBlock(lastBlockData);
            setCanBeClaimed(canBeClaimedStatus);

            // Set initial timer based on remaining blocks; start at 3 minutes by rounding up to next block
            if (!canBeClaimedStatus && rebirth?.finishBlock && lastBlockData?.height != null) {
                const rawBlocksRemaining = Math.max(rebirth.finishBlock - lastBlockData.height, 0);
                const adjustedBlocksRemaining = rawBlocksRemaining > 0 ? rawBlocksRemaining + 1 : 0;
                setSecondsRemaining(adjustedBlocksRemaining * 60);
            }

            setTimeout(() => setHideDuck(true), 2900);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchAnimalInitialData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!animal || !rebirth) return;
        fetchInitialData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [animal, rebirth]);

    useEffect(() => {
        if (!rebirth?.finishBlock || !lastBlock || canBeClaimed) return;

        const TARGET_BLOCK = rebirth.finishBlock;
        const initialBlocksRemaining = Math.max(TARGET_BLOCK - lastBlock.height, 0);
        const adjustedBlocksRemaining = initialBlocksRemaining > 0 ? initialBlocksRemaining + 1 : 0;
        let secondsCounter = adjustedBlocksRemaining * 60;
        let refetchInterval = 120;

        // Initialize current seconds
        setSecondsRemaining(secondsCounter);

        const interval = setInterval(async () => {
            try {
                secondsCounter--;
                refetchInterval--;

                setSecondsRemaining(Math.max(secondsCounter, 0));

                // Periodically refresh the last block and check claimability
                if (refetchInterval <= 0) {
                    const currentLastBlock = await helperService.getBlockchainLastBlockHeader();
                    setLastBlock(currentLastBlock);
                    if (currentLastBlock.height >= TARGET_BLOCK) {
                        setCanBeClaimed(true);
                    }
                    refetchInterval = 30;
                }

                if (secondsCounter <= 0) {
                    // Keep behavior allowing claim after timer elapses
                    setCanBeClaimed(true);
                    clearInterval(interval);
                }
            } catch (e) {}
        }, 1000);

        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rebirth, lastBlock, canBeClaimed]);

    if (redirectToDuck) {
        return <Navigate to={getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })} />;
    }

    if (!loaded || !animal) {
        return <Preloader isFullSize subText="common.loading_data" textClass="mt-4" svgClass="mt-5" />;
    }

    const { duckDetails, color } = ducksService.getDuckParametersFromGenotype(animal.name, {
        assetId: animal.assetId,
    });

    const capitalizedAnimalType = capitalize(singularize(t(`animals.${animalType?.toLocaleLowerCase()}s`)));

    return (
        <div className="rebirth-page-main-container night-theme">
            <ContentWrapper noRightMargin>
                <div className="rebirth-page__row">
                    <div
                        className="duck-page__image-wrapper"
                        style={{ alignItems: 'center', justifyContent: 'center', display: 'flex' }}
                    >
                        <img
                            hidden={hideDuck || canBeClaimed}
                            className="duck-page__image duck-reborn"
                            style={{ backgroundColor: `#${DUCK_COLORS[color]}` }}
                            src={duckDetails.image}
                            alt={`${animal.name} duck`}
                            width="460px"
                        />
                        {!canBeClaimed && (
                            <img
                                className="rebirth-rebirth-gate"
                                style={{ backgroundColor: gateBgColor, padding: '30px' }}
                                src={gateImage}
                                alt={`${animal.name} duck`}
                                width="460px"
                            />
                        )}
                        <RebirthPreloader rebirthType={basePath} />
                        {canBeClaimed && (
                            <img
                                className={'rebirth-rebirth-gate'}
                                style={{ backgroundColor: gateBgColor }}
                                src={gateStoppedImage}
                                alt={`${animal.name}`}
                                width="460px"
                            />
                        )}
                    </div>
                    <div className="rebirth-page-right-column xmas-bg-dark">
                        <h1 className="main-info__title text-center mt-5 mb-5">
                            {!canBeClaimed && (
                                <Trans
                                    i18nKey="rebirth.started"
                                    values={{ animalType: capitalizedAnimalType }}
                                    className="mt-5"
                                />
                            )}
                            {canBeClaimed && (
                                <Trans
                                    i18nKey="rebirth.finished"
                                    values={{ animalType: capitalizedAnimalType }}
                                    className="mt-5"
                                />
                            )}
                        </h1>
                        {!canBeClaimed && (
                            <h1 className="mt-5 text-center" style={{ fontSize: '5rem' }}>
                                ~{Math.floor(secondsRemaining / 60)}:{String(secondsRemaining % 60).padStart(2, '0')}
                            </h1>
                        )}
                        {canBeClaimed && !claimedResult && (
                            <div className="text-center">
                                <Trans i18nKey="rebirth.claim_the_result" className="mt-5" />
                            </div>
                        )}
                        <div className="rebirth-page-buttons-container">
                            {canBeClaimed && !claimedResult && (
                                <Button className="finish-rebirth-btn" onClick={async () => finishRebirth()}>
                                    <Trans i18nKey="rebirth.claim_btn_text" />
                                </Button>
                            )}
                            {hasItem.hwerase && canBeClaimed && !claimedResult && (
                                <Button className="finish-rebirth-btn" onClick={() => setOpenHweraseModal(true)}>
                                    <Trans i18nKey="rebirth.claim_using" />
                                    <Trans
                                        ns="ArtefactsTypes"
                                        i18nKey={`${artHwerase?.name.replace('-', '_').toLowerCase()}.title`}
                                    />
                                </Button>
                            )}
                            {hasItem.hwescue && canBeClaimed && !claimedResult && (
                                <Button
                                    className="finish-rebirth-btn"
                                    onClick={async () => finishRebirth(artHwrescue?.assetId)}
                                >
                                    <Trans i18nKey="rebirth.claim_using" />
                                    <Trans
                                        ns="ArtefactsTypes"
                                        i18nKey={`${artHwrescue?.name.replace('-', '_').toLowerCase()}.title`}
                                    />
                                </Button>
                            )}
                            {hasItem.double && canBeClaimed && !claimedResult && (
                                <Button
                                    className="finish-rebirth-btn"
                                    onClick={async () => finishRebirth(artDouble?.assetId, undefined, true)}
                                >
                                    <Trans i18nKey="rebirth.claim_using" />
                                    <Trans
                                        ns="ArtefactsTypes"
                                        i18nKey={`${artDouble?.name.replace('-', '_').toLowerCase()}.title`}
                                    />
                                </Button>
                            )}
                        </div>
                        {hasItem.double && canBeClaimed && (
                            <div className="mt-5 text-center">
                                <Trans i18nKey="rebirth.item_double_text" />
                            </div>
                        )}
                    </div>
                </div>

                {artHwerase && (
                    <HweraseModal
                        isOpen={openHweraseModal}
                        onClose={onCloseHweraseModal}
                        hweraseId={artHwerase.assetId}
                        animalType={animalType}
                        finishRebirth={finishRebirth}
                    />
                )}
            </ContentWrapper>
        </div>
    );
};

export default RebirthPage;
