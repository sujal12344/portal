import { Trans, useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { generatePath } from 'react-router';

import { IArtefact } from '$shared/types';
import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import useActiveBreedingList from '$/hooks/baby-ducks/useActiveBreedingList';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useTurningIntoDuckTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import { showSuccessMessage } from '$/services/utils';
import Button from '$/components/common/Button';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import DuckPreview from '$/pages/HatchDuckPage/components/DuckPreview/DuckPreview';
import Spinner from '$/components/common/Spinner';
import useFreeGene from '$/hooks/useFreeGene';

import st from './TurnIntoDuckFreeGene.module.scss';

interface Props {
    item: IArtefact;
}
const TurnIntoDuckFreeGene = ({ item }: Props): JSX.Element | null => {
    const { t } = useTranslation();
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: activeBreedingList } = useActiveBreedingList();
    const { assetId: ducklingId = '', blacklisted } = duckling ?? {};
    const txId = activeBreedingList?.getByValue(ducklingId);
    const { timer, cooldownIsLoading, timerIsFinished } = useTurningIntoDuckTimer(nftId);
    const { turnAnimalIntoAnimalFreeGene, isLoading } = useFreeGene(item, txId, AnimalType.DUCKS, nftId);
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
        if (txId == null || blacklisted || !timerIsFinished) {
            return;
        }
        const result = await turnAnimalIntoAnimalFreeGene();
        if (!result) return;
        const { animalData, animalImage } = result;

        if (animalData) {
            OpenSwalWrapper(SwalType.Simple, {
                title: t('incubator.hatching.success_message'),
                content: <DuckPreview name={animalData.name} assetId={animalData.assetId} duckImg={animalImage} />,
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
                            nftId: animalData.assetId,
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
