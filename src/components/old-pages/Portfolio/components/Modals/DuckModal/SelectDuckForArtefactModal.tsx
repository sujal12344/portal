import { useCallback, useMemo } from 'react';
import { Trans } from 'react-i18next';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';

import { WEARABLE_ITEM_GROUP } from '$shared/constants';
import { isBreedable, isGenesis, isJackpot } from '$shared/domain/ducks';
import type { IArtefact } from '$shared/types';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';

import { CardsContainer } from '$/components/Cards';
import DuckCardV2 from '$/components/old-pages/Portfolio/components/Modals/DuckModal/DuckCardV2';
import { exclude, or } from '$/utils/functional';

import classes from './styles.module.css';

interface Props {
    isOpen: boolean;
    artefact: IArtefact;
    ducks: IDuckDetailsV2[];
    disableForm: boolean;
    onSelect: (artefact: IArtefact, duck: IDuckDetailsV2) => Promise<void>;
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
    const select = useCallback(async (duck: IDuckDetailsV2) => onSelect(artefact, duck), [onSelect, artefact]);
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
    let ducklist: IDuckDetailsLocked[] = [];
    if (artefact?.type === 'ART-POTION') {
        ducklist = availableDucks.filter((duck) => duck.farmingParams?.stakedBefore || duck.basePower);
    } else {
        ducklist = availableDucks.filter((duck: IDuckDetailsV2) =>
            Object(duck).hasOwnProperty('connections')
                ? duck.connections?.every(
                      (con) =>
                          !artefactType ||
                          (artefactType[1] !== con.type &&
                              !(
                                  forbiddenCombinationHeadTypes.includes(con.type) &&
                                  forbiddenCombinationHeadTypes.includes(artefactType[1])
                              )),
                  ) && !duck.name.endsWith('-JU')
                : false,
        );
    }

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
                    <Trans i18nKey="common.choose_duck" />
                </span>
                <CardsContainer>
                    {ducklist.map((duck: IDuckDetailsV2) => (
                        <DuckCardV2 key={duck.assetId} duck={duck} disableForm={disableForm} onSelect={select} />
                    ))}
                </CardsContainer>

                {ducklist.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans ns="PortfolioPage" i18nKey="no_proper_duck" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectDuckForArtefactModal;
