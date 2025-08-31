import { Trans, useTranslation } from 'react-i18next';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';
import { AnimalType } from '$shared/types/animals';

import { CardsContainer, EmptyPerch } from '$/components/Cards';
import rebirthOutcomes, {
    rebirthStakingOutcomes,
    rebirthVPerches,
} from '$/pages/AnimalPage/smarties/RebirthOutcomes/config';

import classes from './styles.module.css';
import HweraseArtefactCard from './HweraseArtefactsCard';
import generateHweraseCodeByPrizeUrl from './utils/generateHweraseCodeByPrizeUrl';
import EmptyStakingItem from '$/components/Cards/EmptyStakingItem';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    animalType: AnimalType;
    hweraseId: string;
    finishRebirth: (hweraseId: string, code: string) => Promise<void>;
};

const stakingItems = ['beach', 'perch', 'vperch', 'docking', 'battleground', 'garage'];

const HweraseModal = ({ isOpen, onClose, animalType, hweraseId, finishRebirth }: Props): JSX.Element => {
    const { t } = useTranslation(['AnimalPage', 'CommonPage'], { nsMode: 'fallback' });
    const hasVPerch = rebirthOutcomes[animalType].some((item) => item.title === 'vperch');
    const availablePrizesNames = rebirthOutcomes[animalType].filter((item) => !stakingItems.includes(item.title));
    const stakingPrize =
        animalType === AnimalType.TURTLES
            ? [...rebirthStakingOutcomes[animalType], ...rebirthStakingOutcomes[AnimalType.DUCKS]]
            : rebirthStakingOutcomes[animalType];
    const combinedPrizes = [...availablePrizesNames, ...stakingPrize, ...(hasVPerch ? rebirthVPerches : [])].map(
        (item, index) => {
            let itemTitle = '';
            let stakingKey: string | undefined = undefined;
            let itemAnimalType = animalType;
            if (stakingItems.includes(item.title)) {
                let key = '';
                switch (item.title) {
                    case 'beach':
                        key = 'sand';
                        itemAnimalType = AnimalType.TURTLES;
                        break;
                    case 'vperch':
                        key = 'vPerch';
                        break;
                    case 'garage':
                        key = 'garages';
                        itemAnimalType = AnimalType.EAGLES;
                        break;
                    case 'perch':
                        key = 'perches';
                        itemAnimalType = AnimalType.DUCKS;
                        break;
                    default:
                        key = item.title;
                        break;
                }

                stakingKey = `${key}-${item.code?.split('_')[1]}`;
                const stakingTranslation = t(`rebirth_tab.chances.${item.title}`, {
                    type: stakingKey.split('-')[0],
                });
                itemTitle = stakingTranslation;
            } else {
                itemTitle = t(`rebirth_tab.chances.${item.title}`);
            }
            return {
                ...item,
                key: `${index}-${item.title}`,
                code: item.code ?? generateHweraseCodeByPrizeUrl(item.img, item.level),
                title: itemTitle,
                stakingKey,
                itemAnimalType,
                isVPerch: item.title === 'vperch',
            };
        },
    );

    const selectCodeText = (itemName: string) => {
        if (itemName.startsWith('ART-')) {
            return `item!${itemName}`;
        }
        return itemName;
    };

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
                    {combinedPrizes.map((artefact) => {
                        if (!artefact.key) return null;

                        if (artefact.isVPerch && artefact.stakingKey !== undefined) {
                            return (
                                <EmptyPerch
                                    key={artefact.stakingKey}
                                    isVPerch
                                    color={artefact.stakingKey.split('-')[1]}
                                    footerText={t('common.select')}
                                    onClick={async () => finishRebirth(hweraseId, selectCodeText(artefact.code))}
                                />
                            );
                        }

                        if (artefact.stakingKey !== undefined) {
                            return (
                                <EmptyStakingItem
                                    key={artefact.stakingKey}
                                    animalType={artefact.itemAnimalType}
                                    color={artefact.stakingKey.split('-')[1]}
                                    footerText={t('common.select')}
                                    onClick={async () => finishRebirth(hweraseId, selectCodeText(artefact.code))}
                                />
                            );
                        }

                        return (
                            <HweraseArtefactCard
                                key={artefact.key}
                                code={artefact.code ?? ''}
                                url={artefact.img}
                                title={artefact.title}
                                onClick={async () => finishRebirth(hweraseId, selectCodeText(artefact.code))}
                                t={t}
                            />
                        );
                    })}
                </CardsContainer>

                {availablePrizesNames.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="no_proper_artefact" ns="PortfolioPage" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default HweraseModal;
