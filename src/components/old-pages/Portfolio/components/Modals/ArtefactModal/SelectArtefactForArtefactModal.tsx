import React, { useCallback, useMemo } from 'react';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';
import { Trans } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import { CardsContainer } from '$/components/Cards';

import classes from './styles.module.css';
import ArtefactCard from './ArtefactCard';

interface Props {
    isOpen: boolean;
    artefact: IArtefact;
    artefacts: IArtefact[];
    disableForm: boolean;
    onSelect: (dupliArtefact: IArtefact, artefact: IArtefact) => Promise<void>;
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
        (selectedArtefact: IArtefact) => onSelect(artefact, selectedArtefact),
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
                <Trans i18nKey={`artefacts.types.${lowerCaseType}.title`} />
            </ModalHeader>

            <ModalBody>
                <span className={classes.description}>
                    <Trans i18nKey={`artefacts.types.${lowerCaseType}.description`} />
                </span>
                <span className={classes.choseTheDuck}>
                    <Trans i18nKey="common.choose_artefact" />
                </span>
                <CardsContainer>
                    {arrayArtifacts.map((artefact: IArtefact) => (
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
                        <Trans i18nKey="portfolio.no_proper_artefact" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectArtefactForArtefactModal;
