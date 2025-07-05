import { Trans, useTranslation } from 'react-i18next';

import DucksList from '../../components/DucksList';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './CoreTeamSlide.module.scss';
import cn from 'classnames';
import { ANIMAL_PROPERTIES } from '$shared/constants';
import AnimalListItem from '../../components/AnimalListItem';
import { AnimalType } from '$shared/types/animals';

const CoreTeamSlide = (): JSX.Element => {
    const { t } = useTranslation(['OnboardingPage', 'translations'], { nsMode: 'fallback' });

    const allAnimalsProps = Object.values(ANIMAL_PROPERTIES).filter((prop) => !!prop.genesis);
    const allAnimals = allAnimalsProps.map((prop) => ({
        [prop.animalType]: prop.genesis
            ? (Object.entries(prop.genesis).filter(([key, _]) => !key.includes('W') && key.length !== 1) as [
                  string,
                  { name: string },
              ][])
            : [],
    }));

    return (
        <TwoPartsTemplate
            columnContainer
            rightClassName={st.right}
            leftClassName={st.left}
            left={
                <TextBlock title={<Trans ns="OnboardingPage" i18nKey="slides.core_team_2.title" />}>
                    <Trans ns="OnboardingPage" i18nKey="slides.core_team_2.text" />
                </TextBlock>
            }
            right={
                <DucksList showHint className={st.list} asColumn={true}>
                    {allAnimals.map((animalGroup) => {
                        const animalType = Object.keys(animalGroup)[0] as AnimalType;
                        const items = animalGroup[animalType];

                        return (
                            <div key={animalType} className={cn(st.flex, st.column)}>
                                <h3>{t(`animals.${animalType.toLowerCase()}s`)}</h3>
                                <ul className={st.grid}>
                                    {items.map(
                                        ([key, value]) =>
                                            key !== 'MANTLE' && ( // exception for a duxplorer workaround.
                                                <AnimalListItem
                                                    key={key}
                                                    genotype={key}
                                                    caption={value.name}
                                                    animalType={animalType}
                                                />
                                            ),
                                    )}
                                </ul>
                            </div>
                        );
                    })}
                </DucksList>
            }
        />
    );
};

export default CoreTeamSlide;
