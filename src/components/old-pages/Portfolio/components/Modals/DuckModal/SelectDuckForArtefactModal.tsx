import React, { useCallback, useMemo } from 'react';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';
import { Trans } from 'react-i18next';

import type { IArtefact, IDuckDetails } from '$shared/types';
import { isBreedable, isGenesis, isJackpot } from '$shared/domain/ducks';
import { WEARABLE_ITEM_GROUP } from '$shared/constants';

import { exclude, or } from '$/utils/functional';
import { CardsContainer } from '$/components/Cards';

import DuckCard from './DuckCard';
import classes from './styles.module.css';

type DucklistProp = IDuckDetails & {
    connections?: Array<{
        type: string;
    }>;
};
interface Props {
    isOpen: boolean;
    artefact: IArtefact;
    ducks: IDuckDetails[];
    disableForm: boolean;
    onSelect: (artefact: IArtefact, duck: IDuckDetails) => Promise<void>;
    onClose: () => void;
}

const SelectDuckForArtefactModal = ({
    isOpen,
    artefact,
    ducks,
    disableForm,
    onSelect,
    onClose,
}: Props): JSX.Element => {
    const { type } = artefact;
    const select = useCallback((duck: IDuckDetails) => onSelect(artefact, duck), [onSelect, artefact]);
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];

    const availableDucks = useMemo(() => {
        if (type === 'ART-XHAT' || type === 'ART-POMP') {
            return exclude(or(isGenesis, isJackpot, isBreedable), ducks);
        }
        if (type === 'ART-MIRROR') {
            return exclude(or(isGenesis, isJackpot), ducks);
        }

        return ducks;
    }, [ducks, type]);

    const artefactType = Object.entries(WEARABLE_ITEM_GROUP).find((item) => item[0] === artefact?.type);
    const ducklist: DucklistProp[] = availableDucks.filter((duck: DucklistProp) =>
        Object(duck).hasOwnProperty('connections')
            ? duck.connections?.every((con) => {
                  return (
                      !artefactType ||
                      (artefactType[1] !== con.type &&
                          !(
                              forbiddenCombinationHeadTypes.includes(con.type) &&
                              forbiddenCombinationHeadTypes.includes(artefactType[1])
                          ))
                  );
              }) && !duck.name.endsWith('-JU')
            : false,
    );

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
                    <Trans i18nKey="common.choose_duck" />
                </span>
                <CardsContainer>
                    {ducklist.map((duck: IDuckDetails) => (
                        <DuckCard key={duck.assetId} duck={duck} disableForm={disableForm} onSelect={select} />
                    ))}
                </CardsContainer>

                {ducklist.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="portfolio.no_proper_duck" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectDuckForArtefactModal;
