import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Redirect, useLocation, useParams } from 'react-router-dom';
import { Button } from 'reactstrap';

import swal from '@sweetalert/with-react';

import { DUCK_COLORS } from '$shared/constants';
import { IArtefact, ILastBlockHeader, RebirthProps } from '$shared/types';
import { AnimalType } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { singularize } from '$shared/utils';

import Preloader from '$/components/common/Preloader';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines';
import helperService from '$/services/api/helper';
import oracleService from '$/services/api/oracle';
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

type RebirthPaths = 'rebirth-duck' | 'rebirth-turtle' | 'rebirth-canine' | 'rebirth-feline' | 'rebirth-mutant';

const RebirthPage = (): JSX.Element => {
    const [loaded, setLoaded] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [animal, setAnimal] = useState<any>(null);
    const [hideDuck, setHideDuck] = useState(false);
    const [redirectToDuck, setRedirectToDuck] = useState(false);
    const [secondsRemaining, setSecondsRemaining] = useState(180);
    const [canBeClaimed, setCanBeClaimed] = useState(false);
    const [rebirth, setRebirth] = useState<RebirthProps | undefined>();
    const [artDouble, setArtDouble] = useState<IArtefact | null>(null);
    const [artHwerase, setArtHwerase] = useState<IArtefact | null>(null);
    const [artHwrescue, setArtHwescue] = useState<IArtefact | null>(null);
    const [claimedResult, setClaimedResult] = useState(false);
    const [hasItem, setHasItem] = useState({ double: false, hwerase: false, hwescue: false });
    const [lastBlock, setLastBlock] = useState<ILastBlockHeader | null>(null);
    const [animalType, setAnimalType] = useState<AnimalType | null>(null);
    const { nftId }: { nftId: string } = useParams();
    const [openHweraseModal, setOpenHweraseModal] = useState(false);

    const location = useLocation();
    const path = location.pathname;
    const basePath = path.split('/')[1] as RebirthPaths;

    const { t } = useTranslation();
    const { userAddress, authType } = useAuth();

    const onCloseHweraseModal = () => {
        setOpenHweraseModal(false);
    };

    const getSecondsRemaining = (finishBlock) => {
        if (!lastBlock) {
            return 180;
        }
        const currentTimestamp = Date.now();
        const timeDiff = Math.ceil((currentTimestamp - lastBlock.timestamp) / 1000);
        return (finishBlock + 1 - lastBlock.height) * 60 - timeDiff;
    };

    const finishRebirth = async (artefactId?: string, code?: string) => {
        if (!rebirth || !animal || !animalType) return;

        try {
            const extraFee = await oracleService.getStatic('extraFee');
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishRebirth,
                authType,
                rebirth.initTx,
                extraFee,
                animalType,
                artefactId,
                code,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            setClaimedResult(true);
            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();

            let rebirthData: RebirthProps | undefined;
            switch (basePath) {
                case 'rebirth-duck':
                    rebirthData = await rebirthService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
                case 'rebirth-turtle':
                    rebirthData = await rebirthTurtleService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
                case 'rebirth-canine':
                    rebirthData = await rebirthCanineService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
                case 'rebirth-feline':
                    rebirthData = await rebirthFelineService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
            }

            if (rebirthData?.win) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
                    content: (
                        <RebirthPreview prize={rebirthData?.win} rebirthDetails={rebirthData} rebirthType={basePath} />
                    ),
                    buttons: {
                        cancel: {
                            text: 'Close',
                            value: 'close',
                            visible: true,
                            closeModal: true,
                        },
                    },
                }).then((value) => {
                    if (value === 'close') {
                        const pathToRedirect = getUrl(ROUTES.FARM, { address: userAddress, tab: 'rebirths' });
                        window.location.replace(pathToRedirect);
                    } else {
                        swal('Congratulations');
                    }
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    };

    const finishRebirthGiftDouble = async () => {
        if (!rebirth || !artDouble || !animal || !animalType) return;

        try {
            const extraFee = await oracleService.getStatic('extraFee');
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishRebirthDouble,
                authType,
                rebirth.initTx,
                artDouble.assetId,
                extraFee,
                animalType,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            setClaimedResult(true);
            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();

            let rebirthData: RebirthProps | undefined;
            switch (basePath) {
                case 'rebirth-duck':
                    rebirthData = await rebirthService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
                case 'rebirth-turtle':
                    rebirthData = await rebirthTurtleService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
                case 'rebirth-canine':
                    rebirthData = await rebirthCanineService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
                case 'rebirth-feline':
                    rebirthData = await rebirthFelineService.getRebirthByAssetOnAddress(userAddress, nftId);
                    break;
            }
            if (rebirthData?.win) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
                    content: (
                        <RebirthPreview
                            prize={rebirthData?.win}
                            rebirthDetails={rebirthData}
                            giftDouble
                            rebirthType={basePath}
                        />
                    ),
                    buttons: {
                        cancel: {
                            text: 'Close',
                            value: 'close',
                            visible: true,
                            closeModal: true,
                        },
                    },
                }).then((value) => {
                    if (value === 'close') {
                        const pathToRedirect = getUrl(ROUTES.FARM, { address: userAddress });
                        window.location.replace(pathToRedirect);
                    } else {
                        swal('Congratulations');
                    }
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    };

    const fetchAnimalInitialData = async () => {
        let animalData;
        let rebirthData: RebirthProps | undefined;

        switch (basePath) {
            case 'rebirth-duck':
                setAnimalType(AnimalType.DUCKS);
                animalData = (await ducksService.getOneDuckDetailsV2(nftId)) as IDuckDetailsV2;
                rebirthData = await rebirthService.getRebirthByAssetOnAddress(userAddress, nftId);
                break;
            case 'rebirth-turtle':
                setAnimalType(AnimalType.TURTLES);
                animalData = await turtlesService.getOneAnimalDetailsV2(nftId);
                rebirthData = await rebirthTurtleService.getRebirthByAssetOnAddress(userAddress, nftId);
                break;
            case 'rebirth-canine':
                setAnimalType(AnimalType.CANINES);
                animalData = await caninesService.getOneAnimalDetailsV2(nftId);
                rebirthData = await rebirthCanineService.getRebirthByAssetOnAddress(userAddress, nftId);
                break;
            case 'rebirth-feline':
                setAnimalType(AnimalType.FELINES);
                animalData = await felinesService.getOneAnimalDetailsV2(nftId);
                rebirthData = await rebirthFelineService.getRebirthByAssetOnAddress(userAddress, nftId);
                break;
        }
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
            const items = await artefactService.fetchAllArtefactsForUser(userAddress);
            const artDouble = items.filter((item) => item.type === 'ART-GIFT_DOUBL' && !item.onSale);
            const artHwerase = items.filter((item) => item.type === 'ART-HWERASE' && !item.onSale);
            const artHwrescue = items.filter((item) => item.type === 'ART-HWRESCUE' && !item.onSale);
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
        if (canBeClaimed) return;

        const checkClaimTime = setInterval(async () => {
            if (!rebirth || !rebirth.finishBlock) {
                const currentLastBlock = await helperService.getBlockchainLastBlockHeader();
                setLastBlock(currentLastBlock);
                setCanBeClaimed(rebirth?.finishBlock ? currentLastBlock.height >= rebirth.finishBlock : false);
            }
        }, 5000);

        const claimTimeInterval = setInterval(async () => {
            let secondsRemainingValue = getSecondsRemaining(rebirth?.finishBlock);
            secondsRemainingValue = secondsRemainingValue < 0 ? 0 : secondsRemainingValue;
            setSecondsRemaining(secondsRemainingValue);
        }, 1000);

        return () => {
            clearInterval(checkClaimTime);
            clearInterval(claimTimeInterval);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [canBeClaimed, lastBlock]);

    if (redirectToDuck) {
        return <Redirect to={getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })} />;
    }

    if (!loaded || !animal) {
        return <Preloader isFullSize subText="duckpage.loading_data" textClass="mt-4" svgClass="mt-5" />;
    }

    const { duckDetails, color } = ducksService.getDuckParametersFromGenotype(animal.name);

    return (
        <div className="duck-page night-theme">
            <ContentWrapper noRightMargin>
                <div className="duck-page__row">
                    <div className="duck-page__card-col">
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
                                    className="duck-page__image"
                                    style={{ backgroundColor: '#363B46', padding: '30px' }}
                                    src="/static/img/rebirth/gate.svg"
                                    alt={`${animal.name} duck`}
                                    width="460px"
                                />
                            )}
                            <RebirthPreloader rebirthType={basePath} />
                            {canBeClaimed && (
                                <img
                                    className="duck-page__image"
                                    style={{ backgroundColor: '#363B46' }}
                                    src="/static/img/rebirth/gate_stoppped.svg"
                                    alt={`${animal.name} duck`}
                                    width="460px"
                                />
                            )}
                        </div>
                    </div>
                    <div className="col rebirth-right-col">
                        <div className="rebirth-right-col__inner">
                            <div className="duck-page__info-col">
                                <div className="duck-page__info-col-container">
                                    <div className="main-info pt-5 mb-5" style={{ paddingRight: 0 }}>
                                        <div className="main-info__header mt-5 mb-5">
                                            <h2 className="main-info__title text-center mt-5 mb-5">
                                                {!canBeClaimed && (
                                                    <Trans
                                                        i18nKey="rebirth.started"
                                                        values={{
                                                            animalType: singularize(
                                                                t(`animals.${animalType?.toLocaleLowerCase()}s`),
                                                            ),
                                                        }}
                                                        className="mt-5"
                                                    />
                                                )}
                                                {canBeClaimed && (
                                                    <Trans
                                                        i18nKey="rebirth.finished"
                                                        values={{
                                                            animalType: singularize(
                                                                t(`animals.${animalType?.toLocaleLowerCase()}s`),
                                                            ),
                                                        }}
                                                        className="mt-5"
                                                    />
                                                )}
                                            </h2>
                                        </div>
                                        {!canBeClaimed && (
                                            <h1 className="mt-5 text-center" style={{ fontSize: '5rem' }}>
                                                ~{Math.floor(secondsRemaining / 60)}:
                                                {String(secondsRemaining % 60).padStart(2, '0')}
                                            </h1>
                                        )}
                                        {canBeClaimed && !claimedResult && (
                                            <div className="text-center">
                                                <Trans i18nKey="rebirth.claim_the_result" className="mt-5" />
                                            </div>
                                        )}
                                        {canBeClaimed && !claimedResult && (
                                            <div className="price-card__button-container mt-4">
                                                <Button
                                                    className="price-card__button mt-5"
                                                    onClick={() => finishRebirth()}
                                                >
                                                    <Trans i18nKey="rebirth.claim_btn_text" />
                                                </Button>
                                            </div>
                                        )}
                                        {hasItem.hwerase && canBeClaimed && !claimedResult && (
                                            <div className="price-card__button-container mt-4">
                                                <Button
                                                    className="price-card__button mt-5"
                                                    onClick={() =>
                                                        basePath === 'rebirth-canine'
                                                            ? setOpenHweraseModal(true)
                                                            : // ? finishRebirth(artHwerase?.assetId)
                                                              finishRebirthGiftDouble
                                                    }
                                                >
                                                    <Trans i18nKey="rebirth.claim_using" />
                                                    <Trans i18nKey={artHwerase?.title} />
                                                </Button>
                                            </div>
                                        )}
                                        {hasItem.hwescue && canBeClaimed && !claimedResult && (
                                            <div className="price-card__button-container mt-4">
                                                <Button
                                                    className="price-card__button mt-5"
                                                    onClick={() =>
                                                        basePath === 'rebirth-canine'
                                                            ? finishRebirth(artHwrescue?.assetId)
                                                            : finishRebirthGiftDouble
                                                    }
                                                >
                                                    <Trans i18nKey="rebirth.claim_using" />
                                                    <Trans i18nKey={artHwrescue?.title} />
                                                </Button>
                                            </div>
                                        )}
                                        {hasItem.double && canBeClaimed && !claimedResult && (
                                            <div className="price-card__button-container mt-4">
                                                <Button
                                                    className="price-card__button mt-5"
                                                    onClick={() =>
                                                        basePath === 'rebirth-canine'
                                                            ? finishRebirth(artDouble?.assetId)
                                                            : finishRebirthGiftDouble
                                                    }
                                                >
                                                    <Trans i18nKey="rebirth.claim_using" />
                                                    <Trans i18nKey={artDouble?.title} />
                                                </Button>
                                            </div>
                                        )}
                                        {hasItem.double && canBeClaimed && (
                                            <div className="mt-5 text-center">
                                                <Trans i18nKey="rebirth.item_double_text" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {artHwerase && (
                    <HweraseModal
                        isOpen={openHweraseModal}
                        onClose={onCloseHweraseModal}
                        hweraseId={artHwerase.assetId}
                        animalType={AnimalType.CANINES}
                        finishRebirth={finishRebirth}
                    />
                )}
            </ContentWrapper>
        </div>
    );
};

export default RebirthPage;
