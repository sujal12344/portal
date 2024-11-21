import { Trans, useTranslation } from 'react-i18next';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';

import { AnimalType } from '$shared/types/animals';

import { CardsContainer } from '$/components/Cards';
import rebirthOutcomes from '$/pages/AnimalPage/smarties/RebirthOutcomes/config';

import classes from './styles.module.css';
import HweraseArtefactCard from './HweraseArtefactsCard';
import generateHweraseCodeByPrizeUrl from './utils/generateHweraseCodeByPrizeUrl';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    animalType: AnimalType;
    hweraseId: string;
    finishRebirth: (hweraseId: string, code: string) => Promise<void>;
};

const HweraseModal = ({ isOpen, onClose, animalType, hweraseId, finishRebirth }: Props): JSX.Element => {
    const { t } = useTranslation();
    const translationType = animalType.toLowerCase();

    const availablePrizesNames = rebirthOutcomes(false)[AnimalType.CANINES].map((item) => ({
        ...item,
        code: generateHweraseCodeByPrizeUrl(item.img, item.level),
        title: t(`${translationType}_page.rebirth_tab.chances.${item.title}`),
    }));

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onClose}>
            <ModalHeader toggle={onClose}>
                <Trans i18nKey="rebirth.hwerase_modal.select_prize" />
            </ModalHeader>

            <ModalBody>
                <span className={classes.choseTheDuck}>
                    <Trans i18nKey="rebirth.hwerase_modal.choose_prize_to_hwerase" />
                </span>
                <CardsContainer>
                    {availablePrizesNames.map((artefact) => (
                        <HweraseArtefactCard
                            key={artefact.title}
                            code={artefact.code}
                            url={artefact.img}
                            title={artefact.title}
                            onClick={() => finishRebirth(hweraseId, artefact.code)}
                            t={t}
                        />
                    ))}
                </CardsContainer>

                {availablePrizesNames.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="portfolio.no_proper_artefact" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default HweraseModal;
