import { useMemo } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import { ROUTES } from '$/constants';
import useActiveBreedingList from '$/hooks/baby-ducks/useActiveBreedingList';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import useTurningIntoDuckTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import { useRouteParams } from '$/hooks/react-router';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useFreeGene from '$/hooks/useFreeGene';
import DuckPreview from '$/pages/HatchDuckPage/components/DuckPreview/DuckPreview';
import { showSuccessMessage } from '$/services/utils';

import st from './TurnIntoDuckFreeGene.module.scss';
import { IArtefactV2 } from '$shared/types/items';
import { capitalize } from '$shared/utils';

interface Props {
    item: IArtefactV2;
}
const TurnIntoDuckFreeGene = ({ item }: Props): JSX.Element | null => {
    const { t } = useTranslation(['DucklingPage', 'translations'], { nsMode: 'fallback' });
    const { nftId } = useRouteParams();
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

        return t('turn_into_duck_with_freegene');
    }, [cooldownIsLoading, isLoading, t, timer, timerIsFinished]);

    const capitalizedAnimalType = capitalize(t(`animals.${AnimalType.DUCKS}`, { ns: 'translations' }));

    const turnDucklingIntoDuckFreeGene = useEffectiveCallback(async () => {
        if (txId == null || blacklisted || !timerIsFinished) {
            return;
        }
        const result = await turnAnimalIntoAnimalFreeGene();
        if (!result) return;
        const { animalData, animalImage } = result;

        if (animalData) {
            openSwalWrapper(SwalType.Simple, {
                title: (
                    <Trans
                        ns="IncubatorComponent"
                        i18nKey={'hatching.success_message'}
                        values={{ animalType: capitalizedAnimalType }}
                    />
                ),
                html: <DuckPreview name={animalData.name} assetId={animalData.assetId} duckImg={animalImage} />,
                showCancelButton: false,
                confirmButtonText: t('common.close'),
                className: 'swal-modal-footer-blue-center',
            })?.then((value) => {
                switch (value?.isConfirmed) {
                    case true: {
                        const pathToRedirect = generatePath(ROUTES.DUCK, {
                            nftId: animalData.assetId,
                            tab: 'main',
                        });
                        window.location.replace(pathToRedirect);
                        break;
                    }

                    default:
                        openSwalWrapper(SwalType.ClaimLoader);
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
