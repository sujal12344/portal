import { useRecoilState, useRecoilValue } from 'recoil';
import { nftsAtom, portfolioAnimalModalConfigsAtom, portfolioMoreModalAtom } from '../../utils/atoms';
import { CardsContainer } from '$/components/Cards';
import { useTranslation } from 'react-i18next';
import { Modal, ModalHeader, ModalBody } from 'reactstrap';
import st from './PortfolioModal.module.scss';
import { IArtefactV2 } from '$shared/types/items';
import PortfolioItemCard from '../PortfolioCardComponent/PortfolioItemCard';
import { selectModalTexts } from '../../utils/functions';
import { ModalConfigsFilterActions } from '../../utils/types';

const MoreArtefactsModal = () => {
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const [moreModalOpen, setMoreModalOpen] = useRecoilState(portfolioMoreModalAtom);
    const { itemProperties, filterAction } = useRecoilValue(portfolioAnimalModalConfigsAtom);
    const nfts = useRecoilValue(nftsAtom) as { artefacts: IArtefactV2[] };
    const artefacts = nfts.artefacts;

    if (!itemProperties?.name || !artefacts) return null;

    const nftsList = artefacts.filter((nft) => {
        const c1 = nft.name === itemProperties.name;
        if (nft.level) {
            return c1 && nft.level === itemProperties.level;
        }

        return c1;
    });

    const artefact =
        typeof itemProperties === 'object' &&
        'type' in itemProperties &&
        (itemProperties.type === 'ARTEFACT' || itemProperties.type === 'MANTLE')
            ? (itemProperties as IArtefactV2)
            : undefined;
    const { description, header } = selectModalTexts(filterAction as ModalConfigsFilterActions, t, undefined, artefact);

    return (
        <Modal isOpen={moreModalOpen} size="xl" toggle={() => setMoreModalOpen(false)}>
            <ModalHeader toggle={() => setMoreModalOpen(false)}>
                <span>{header}</span>
            </ModalHeader>

            <ModalBody>
                <span className={st.description}>
                    <span>{description}</span>
                </span>
                <CardsContainer>
                    {nftsList?.map((artefact) => (
                        <PortfolioItemCard key={artefact.assetId} params={artefact} itemType="artefacts" isForModal />
                    ))}
                </CardsContainer>
            </ModalBody>
        </Modal>
    );
};

export default MoreArtefactsModal;
