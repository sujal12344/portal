import { Link, useLocation } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';
import { BreedingLinks } from '$shared/utils/links';

import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';

import st from '../AnimalBreedingPage.module.scss';
import AnimalHatchingCard from './AnimalHatchingCard';

type LeftTabContentProps = {
    url: string;
    felineIsEnabled: boolean;
};

const LeftTabContent = ({ url, felineIsEnabled }: LeftTabContentProps): JSX.Element => {
    const location = useLocation();
    const path = location.pathname.split('/')[2];
    const { t } = useTranslation();

    const filterAnimalToggle = (animal: AnimalType) => {
        if (!felineIsEnabled && animal === AnimalType.FELINES) {
            return false;
        }
        return true;
    };

    return (
        <div className={st.leftTabContainer}>
            <div className={st.pageDescriptionContainer}>
                <p>
                    <Trans
                        i18nKey="breeding.description"
                        values={{ animalType: t(`breeding_calculator.${path}`).toLowerCase() }}
                    />
                </p>
                <p>
                    <Trans
                        i18nKey="breeding.about_animal_description"
                        values={{ animalType: t(`breeding_calculator.${path}`).toLowerCase() }}
                    />
                </p>
                <div className={st.guideLinks}>
                    <ExternalLink href={BreedingLinks.HowToBreed}>
                        <Trans i18nKey="breeding.empty.guide" />
                    </ExternalLink>
                    <ExternalLink href={ROUTES.BREEDING_CALCULATOR}>
                        <Trans i18nKey="breeding.empty.calculator" />
                    </ExternalLink>
                </div>
            </div>
            <div className={st.breedingLinksContainer}>
                {Object.values(AnimalType)
                    .filter(filterAnimalToggle)
                    .map((animal) => {
                        const animalName = `${animal}s`.toLowerCase();

                        return (
                            <Link key={animal} className={st.breedingLinks} to={`${url}/${animalName}`}>
                                {`${t('breeding.breeding')} ${t(`animals.${animalName}`).toLowerCase()}`}
                            </Link>
                        );
                    })}
            </div>
            <div className={st.hatchingcardsContainer}>
                <AnimalHatchingCard path={path} />
            </div>
        </div>
    );
};

export default LeftTabContent;
