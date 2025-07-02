import { useContext } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Modal, ModalBody } from 'reactstrap';

import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';
import { BreedingLinks } from '$shared/utils/links';

import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import ApplyFixGeneModalContent from '$/pages/DucklingPage/BredDucklingPage/smarties/TurnIntoDuckFixGene/hooks/ApplyFixGeneModalContent';

import st from '../AnimalBreedingPage.module.scss';
import { claimContext } from '../context';
import AnimalHatchingCard from './AnimalHatchingCard';
import { IArtefactV2 } from '$shared/types/items';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';

type LeftTabContentProps = {
    url: string;
    isClassEnabled: boolean;
};

const LeftTabContent = ({ url, isClassEnabled }: LeftTabContentProps): JSX.Element => {
    const location = useLocation();
    const { userAddress } = useAuth();
    const path = location.pathname.split('/')[2] || '';
    const { t } = useTranslation(['ArtefactsTypes', 'AnimalBreedingPage', 'translations'], { nsMode: 'fallback' });
    const { openFixGeneModal, setOpenFixGeneModal } = useContext(claimContext);
    const { data: items } = useArtefactUserV2(userAddress);
    const fixGeneItem = items === undefined ? ({} as IArtefactV2) : items.find((item) => item.name === 'ART-FIXGENE');
    const { animal } = useContext(claimContext);

    const commonAnimalsDescription = (
        <p>
            <Trans
                i18nKey="description"
                ns="AnimalBreedingPage"
                values={{ animalType: t(`animals.${path}`).toLowerCase() }}
            />
        </p>
    );
    const mutantsDescription = (
        <p>
            <Trans
                i18nKey="description_mutant"
                ns="AnimalBreedingPage"
                components={{ span: <span style={{ color: '#FF4444' }} /> }}
            />
        </p>
    );

    if (!isClassEnabled && url.includes('eagles')) {
        return <Navigate to={ROUTES.DUCK_BREEDING} replace />;
    }

    return (
        <>
            <div className={`${st.leftTabContainer} breeding-page-left-tab-container-event`}>
                <div className={st.pageDescriptionContainer}>
                    {path.toUpperCase().includes(AnimalType.MUTANTS) ? mutantsDescription : commonAnimalsDescription}
                    <p>
                        <Trans
                            i18nKey="about_animal_description"
                            ns="AnimalBreedingPage"
                            values={{ animalType: t(`animals.${path}`).toLowerCase() }}
                        />
                    </p>
                    <div className={st.guideLinks}>
                        <ExternalLink href={BreedingLinks.HowToBreed}>
                            <Trans i18nKey="empty.guide" ns="AnimalBreedingPage" />
                        </ExternalLink>
                        <ExternalLink href={ROUTES.BREEDING_CALCULATOR}>
                            <Trans i18nKey="empty.calculator" ns="AnimalBreedingPage" />
                        </ExternalLink>
                    </div>
                </div>
                <div className={st.breedingLinksContainer}>
                    {Object.values(AnimalType).map((animal) => {
                        const animalName = `${animal}s`.toLowerCase();

                        if (!isClassEnabled && animal === AnimalType.EAGLES) return null;

                        return (
                            <Link key={animal} className={st.breedingLinks} to={`/breeding/${animalName}`}>
                                {`${t('breeding')} `}
                                <span className={st.lowercase}>
                                    <Trans i18nKey={`animals.${animalName}`.toLowerCase()} />
                                </span>
                            </Link>
                        );
                    })}
                </div>
                <div className={st.hatchingcardsContainer}>
                    <AnimalHatchingCard path={path} />
                </div>
            </div>
            {openFixGeneModal && (
                <Modal isOpen={openFixGeneModal} toggle={() => setOpenFixGeneModal(false)} className={st.fixGeneModal}>
                    <ModalBody>
                        <ApplyFixGeneModalContent
                            activeBreedingTx={animal?.txId}
                            animalType={singularize(path).toUpperCase() as AnimalType}
                            fixGeneItem={fixGeneItem}
                            t={t}
                        />
                    </ModalBody>
                </Modal>
            )}
        </>
    );
};

export default LeftTabContent;
