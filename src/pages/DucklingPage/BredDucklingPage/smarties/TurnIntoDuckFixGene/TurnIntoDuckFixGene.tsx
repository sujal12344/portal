import { useMemo, useState } from 'react';
import { Trans } from 'react-i18next';
import { Modal } from 'reactstrap';

import { IArtefact } from '$shared/types';
import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import { ROUTES } from '$/constants';
import useActiveBreedingList from '$/hooks/baby-ducks/useActiveBreedingList';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import useTurningIntoAnimalTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import { useRouteParams } from '$/hooks/react-router';

import st from './TurnIntoDuckFixGene.module.scss';
import ApplyFixGeneModalContent from './hooks/ApplyFixGeneModalContent';
import { IArtefactV2 } from '$shared/types/items';

const TurnIntoDuckFixGene = ({ fixGeneItem }: { fixGeneItem: IArtefactV2 | undefined }): JSX.Element | null => {
    const [openModal, setOpenModal] = useState(false);
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: activeBreedingList } = useActiveBreedingList();
    const { assetId: ducklingId = '', blacklisted } = duckling ?? {};
    const { timer, cooldownIsLoading, timerIsFinished } = useTurningIntoAnimalTimer(nftId);
    const txId = activeBreedingList?.getByValue(ducklingId);
    const buttonContent = useMemo(() => {
        if (cooldownIsLoading) {
            return <Spinner />;
        }
        if (!timerIsFinished) {
            return timer;
        }

        return <Trans i18nKey="duckling_page.turn_into_duck_with_fixgene" />;
    }, [cooldownIsLoading, timer, timerIsFinished]);
    const turnDucklingIntoDuckFixGene = () => {
        if (txId == null || blacklisted || !timerIsFinished) {
            return;
        }
        setOpenModal(true);
    };

    return (
        <div className={st.wrapper}>
            <Button
                fluid
                className="mt-3 text-center font-size-13"
                onClick={turnDucklingIntoDuckFixGene}
                disabled={cooldownIsLoading || !timerIsFinished}
            >
                {buttonContent}
            </Button>
            <Modal isOpen={openModal} toggle={turnDucklingIntoDuckFixGene} className={st.fixGeneModal}>
                <ApplyFixGeneModalContent
                    activeBreedingTx={txId as string}
                    animalHatchedId={nftId}
                    animalType={AnimalType.DUCKS}
                    fixGeneItem={fixGeneItem}
                />
            </Modal>
        </div>
    );
};

export default TurnIntoDuckFixGene;
