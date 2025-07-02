import { useCallback, useMemo } from 'react';
import { Trans } from 'react-i18next';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';

import type { IArtefactV2 } from '$shared/types';

import { CardsContainer } from '$/components/Cards';

import ArtefactCard from './ArtefactCard';
import classes from './styles.module.css';

interface Props {
    isOpen: boolean;
    artefact: IArtefactV2;
    artefacts: IArtefactV2[];
    disableForm: boolean;
    onSelect: (dupliArtefact: IArtefactV2, artefact: IArtefactV2) => Promise<void>;
    onClose: () => void;
    isPageWithNoParams?: boolean;
}

const SelectArtefactForArtefactModal = ({
    isOpen,
    artefact,
    artefacts,
    disableForm,
    onSelect,
    onClose,
    isPageWithNoParams,
}: Props): JSX.Element => {
    const { type } = artefact;
    const select = useCallback(
        async (selectedArtefact: IArtefactV2) => onSelect(artefact, selectedArtefact),
        [onSelect, artefact],
    );

    const arrayArtifacts = useMemo(() => {
        if (type === 'ART-ITEM_DUPLI') {
            return artefacts.filter((item) => item.type !== 'ART-ITEM_DUPLI' && !item.onSale && !item.isStaked);
        }
        return artefacts;
    }, [artefacts, type]);
    const lowerCaseType = artefact.type?.replace('-', '_').toLowerCase();

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onClose}>
            <ModalHeader toggle={onClose}>
                <Trans ns="ArtefactsTypes" i18nKey={`${lowerCaseType}.title`} />
            </ModalHeader>

            <ModalBody>
                <span className={classes.description}>
                    <Trans ns="ArtefactsTypes" i18nKey={`${lowerCaseType}.description`} />
                </span>
                <span className={classes.choseTheDuck}>
                    <Trans i18nKey="common.choose_artefact" />
                </span>
                <CardsContainer>
                    {arrayArtifacts.map((artefact: IArtefactV2) => (
                        <ArtefactCard
                            artefact={artefact}
                            key={artefact.assetId}
                            disableForm={disableForm}
                            onSelect={select}
                            isPageWithNoParams={isPageWithNoParams}
                        />
                    ))}
                </CardsContainer>

                {arrayArtifacts.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans ns="PortfolioPage" i18nKey="no_proper_artefact" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectArtefactForArtefactModal;
