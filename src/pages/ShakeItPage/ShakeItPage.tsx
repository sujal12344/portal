import { FC, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import swal from '@sweetalert/with-react';

import { IArtefact, ILastBlockHeader } from '$shared/types';
import { ShakesItProps } from '$shared/types/shakesIt';

import Timer from '$/components/Timer/Timer';
import Button from '$/components/common/Button';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';
import helperService from '$/services/api/helper';
import shakeItService from '$/services/api/shakeIt';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import ShakeItPreview from './ShakeItPreview/ShakeItPreview';

interface ShakeItPageState {
    loaded: boolean;
    item: IArtefact | null;
    hideDuck: boolean;
    redirectToItem: boolean;
    canBeClaimed: boolean;
    shakeIt: ShakesItProps | null;
    lastBlock?: ILastBlockHeader;
    claimedResult: boolean;
}

const ShakeItPage: FC = () => {
    const [state, setState] = useState<ShakeItPageState>({
        loaded: false,
        item: null,
        hideDuck: false,
        redirectToItem: false,
        canBeClaimed: false,
        shakeIt: null,
        claimedResult: false,
    });
    const { authType, userAddress } = useAuth();
    const { nftId } = useRouteParams(ROUTES.SHAKEIT);
    const shakeableItemImg = artefactService.getItemImageByAssetId(nftId);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { t } = useTranslation();
    useEffect(() => {
        const fetchData = async () => {
            if (!authType || !userAddress) {
                setState((prevState) => ({
                    ...prevState,
                    redirectToItem: true,
                    loaded: true,
                }));
                return;
            }
            const nftDetails = await artefactService.getArtefactDetails(nftId);
            const shakeIt = await shakeItService.getShakeItByAssetOnAddress(userAddress, nftId);

            if (!shakeIt || shakeIt.status === 'finish') {
                setState((prevState) => ({
                    ...prevState,
                    redirectToItem: true,
                    loaded: true,
                }));
                return;
            }

            const lastBlock = await helperService.getBlockchainLastBlockHeader();
            const canBeClaimed = shakeIt.finishBlock !== undefined && lastBlock.height >= shakeIt.finishBlock;

            setState((prevState) => ({
                ...prevState,
                item: nftDetails,
                loaded: true,
                lastBlock,
                canBeClaimed,
                shakeIt,
            }));

            if (!canBeClaimed) {
                const intervalPointer2 = setInterval(async () => {
                    const currentLastBlock = await helperService.getBlockchainLastBlockHeader();

                    setState((prevState) => ({
                        ...prevState,
                        lastBlock: currentLastBlock,
                        canBeClaimed:
                            shakeIt.finishBlock !== undefined && currentLastBlock.height >= shakeIt.finishBlock,
                    }));
                }, 60000);
                return () => {
                    clearInterval(intervalPointer2);
                };
            }

            setTimeout(() => {
                setState((prevState) => ({
                    ...prevState,
                    hideDuck: true,
                }));
            }, 2900);
        };

        fetchData();

        return () => {};
    }, [authType, nftId, state.lastBlock, userAddress]);
    const finishShakeIt = async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishShakeIt,
                authType,
                state.shakeIt?.initTx,
                extraFee,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            setState((prevState) => ({
                ...prevState,
                claimedResult: true,
            }));

            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();

            const shakeIt = await shakeItService.getShakeItByAssetOnAddress(userAddress, nftId);
            if (shakeIt) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
                    content: ShakeItPreview(shakeIt),
                    buttons: {
                        cancel: {
                            text: 'Close',
                            value: 'close',
                            visible: true,
                            className: '',
                            closeModal: true,
                        },
                    },
                }).then((value) => {
                    switch (value) {
                        case 'close': {
                            const pathToRedirect = generatePath(ROUTES.FARM, {
                                address: userAddress,
                                tab: 'items',
                            });
                            window.location.replace(pathToRedirect);
                            break;
                        }

                        default:
                            swal('Congratulations');
                    }
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    };

    return (
        <div className="duck-page night-theme">
            <ContentWrapper noRightMargin>
                <div className="duck-page__row">
                    <div className="duck-page__card-col">
                        <img className="duck-page__image" src={shakeableItemImg} alt="ART-SNW_GLBES" />
                    </div>
                    <div className="col rebirth-right-col">
                        <div className="rebirth-right-col__inner">
                            <div className="duck-page__info-col">
                                <div className="duck-page__info-col-container">
                                    <div className="main-info pt-5 mb-5" style={{ paddingRight: 0 }}>
                                        <div className="main-info__header mt-5 mb-5">
                                            <h2 className="main-info__title text-center mt-5 mb-5">
                                                {!state.canBeClaimed && (
                                                    <Trans i18nKey="shakeIt.started" className="mt-5" />
                                                )}
                                                {state.canBeClaimed && (
                                                    <Trans i18nKey="shakeIt.finished" className="mt-5" />
                                                )}
                                            </h2>
                                        </div>
                                        {!state.canBeClaimed && <Timer />}

                                        {state.canBeClaimed && !state.claimedResult && (
                                            <div className="text-center">
                                                <Trans i18nKey="shakeIt.claim_the_result" className="mt-5" />
                                            </div>
                                        )}

                                        {state.canBeClaimed && !state.claimedResult && (
                                            <div className="price-card__button-container mt-4">
                                                <Button className="price-card__button mt-5" onClick={finishShakeIt}>
                                                    <Trans i18nKey="shakeIt.claim_btn_text" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ContentWrapper>
        </div>
    );
};

export default ShakeItPage;
