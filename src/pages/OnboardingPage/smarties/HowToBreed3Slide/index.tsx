import { Trans } from 'react-i18next';
import DuckScheme from '../../components/AnimalScheme';
import DuckTag from '../../components/DuckTag';
import st from './HowToBreed3Slide.module.scss';
import { AnimalType } from '$shared/types/animals';

const HowToBreed3Slide = (): JSX.Element => {
    return (
        <div className={st.wrapper}>
            <div className={st.container}>
                <DuckScheme
                    highlightName
                    highlightGenotype
                    genotype={`${'I'.repeat(8)}-GY`}
                    animalType={AnimalType.DUCKS}
                    className={st.duck}
                    imgClassName={st.img}
                    nameClassName={st.name}
                    geneClassName={st.gene}
                    genotypeClassName={st.genotype}
                    tags={
                        <>
                            <DuckTag theme="light-green">4% Rarity</DuckTag>
                            <DuckTag theme="silver">Genesis</DuckTag>
                            <DuckTag theme="red">Sterile</DuckTag>
                        </>
                    }
                />

                <span className={st.sign}>+</span>

                <DuckScheme
                    highlightName
                    highlightGenotype
                    genotype={`${'K'.repeat(8)}-GY`}
                    animalType={AnimalType.DUCKS}
                    className={st.duck}
                    imgClassName={st.img}
                    nameClassName={st.name}
                    geneClassName={st.gene}
                    genotypeClassName={st.genotype}
                    tags={
                        <>
                            <DuckTag theme="light-green">4% Rarity</DuckTag>
                            <DuckTag theme="silver">Genesis</DuckTag>
                            <div className={st.tooltipWrapper}>
                                <DuckTag theme="red">Sterile</DuckTag>

                                <div className={st.tooltip}>
                                    <Trans ns="OnboardingPage" i18nKey="slides.how_to_breed_3.text" />
                                </div>
                            </div>
                        </>
                    }
                />

                <span className={st.sign}>=</span>

                <DuckScheme
                    highlightName
                    highlightGenotype
                    genotype={'IKKIKKIK-HR'}
                    animalType={AnimalType.DUCKS}
                    className={st.duck}
                    imgClassName={st.ducklingImg}
                    geneClassName={st.gene}
                    genotypeClassName={st.genotype}
                    tags={
                        <>
                            <DuckTag theme="purple">100% Rarity</DuckTag>
                            <DuckTag theme="magenta">Hero</DuckTag>
                            <div className={st.tooltipWrapper}>
                                <DuckTag theme="green">Can Breed</DuckTag>
                            </div>
                        </>
                    }
                />
            </div>
        </div>
    );
};

export default HowToBreed3Slide;
