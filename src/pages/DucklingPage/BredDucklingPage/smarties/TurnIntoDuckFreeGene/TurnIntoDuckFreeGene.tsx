import { Trans, useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { generatePath } from 'react-router';

import { IArtefact } from '$shared/types';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useActiveBreedingList, { activeBreedingListQueryKey } from '$/hooks/baby-ducks/useActiveBreedingList';
import useBabyDuckDetails, { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useTurningIntoDuckTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import bredDucklingService from '$/services/api/bred-duckling';
import { authService } from '$/services/authentication';
import Button from '$/components/common/Button';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import ducksService from '$/services/api/ducks';
import DuckPreview from '$/pages/HatchDuckPage/components/DuckPreview/DuckPreview';
import { usePageData } from '$/pages/HatchTurtlePage/hooks';
import breedingService from '$/services/api/breeding';
import Spinner from '$/components/common/Spinner';

import st from './TurnIntoDuckFreeGene.module.scss';

interface Props {
    item: IArtefact;
}
const TurnIntoDuckFreeGene = ({ item }: Props): JSX.Element | null => {
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { t } = useTranslation();
    const { data: activeBreedingList } = useActiveBreedingList();
    const { assetId: ducklingId = '', blacklisted } = duckling ?? {};
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { timer, cooldownIsLoading, timerIsFinished } = useTurningIntoDuckTimer(nftId);
    const { updatePageData } = usePageData();
    const invalidateQueryCache = useInvalidateQueryCache(
        ducksForBreedingQueryKey(userAddress),
        activeBreedingListQueryKey(userAddress),
        babyDuckQueryKey(nftId),
        dappStaticQueryKey(bredDucklingService, 'globalIssuedTimestamp'),
    );
    const buttonContent = useMemo(() => {
        if (isLoading || cooldownIsLoading) {
            return <Spinner />;
        }
        if (!timerIsFinished) {
            return timer;
        }

        return <Trans i18nKey="duckling_page.turn_into_duck_with_freegene" />;
    }, [cooldownIsLoading, isLoading, timer, timerIsFinished]);
    const turnDucklingIntoDuckFreeGene = useEffectiveCallback(async () => {
        const txId = activeBreedingList?.getByValue(ducklingId);
        if (txId == null || blacklisted || !timerIsFinished) {
            return;
        }

        setIsLoading(true);

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.applyLostGeneArtefact,
                authType,
                txId,
                item.assetId,
                ducklingId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            OpenSwalWrapper(SwalType.ClaimLoader);
            updatePageData();
            const duckData = await breedingService.getBreededAnimal(userAddress, txId);
            const duckImage = await ducksService.getDuckImageByAssetId(duckData.assetId);

            if (duckData) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: t('incubator.hatching.success_message'),
                    content: <DuckPreview name={duckData.name} assetId={duckData.assetId} duckImg={duckImage} />,
                    buttons: {
                        cancel: {
                            text: 'Close',
                            value: 'close',
                            visible: true,
                            className: '',
                            closeModal: true,
                        },
                    },
                    className: 'swal-modal-footer-blue-center',
                }).then((value) => {
                    switch (value) {
                        case 'close': {
                            const pathToRedirect = generatePath(ROUTES.DUCK_NO_TAB, {
                                nftId: duckData.assetId,
                            });
                            window.location.replace(pathToRedirect);
                            break;
                        }

                        default:
                            OpenSwalWrapper(SwalType.ClaimLoader);
                    }
                });
            }

            showSuccessMessage(t, 'ducklings.turned_into_duck');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        } finally {
            setIsLoading(false);
        }
    });

    return (
        <div className={st.wrapper}>
            <Button
                fluid
                className="mt-3 text-center font-size-13"
                onClick={turnDucklingIntoDuckFreeGene}
                disabled={isLoading || cooldownIsLoading || !timerIsFinished}
            >
                {buttonContent}
            </Button>
        </div>
    );
};

export default TurnIntoDuckFreeGene;
