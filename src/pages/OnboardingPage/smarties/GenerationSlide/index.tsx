import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import useWindowSize from '$/hooks/useWindowSize';

import DuckScheme from '../../components/AnimalScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './GenerationSlide.module.scss';
import cn from 'classnames';
import { AnimalType } from '$shared/types/animals';
import { ANIMAL_GENERATION_NAMES } from '$shared/constants';

const GenerationSlide = (): JSX.Element => {
    const { isMobile } = useWindowSize();
    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock
                    className={st.textBlock}
                    title={<Trans ns="OnboardingPage" i18nKey="slides.generation.title" />}
                >
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.generation.text_1" />
                    </Text>
                    <br />
                    <section className={st.flexContainer}>
                        <dl className={st.termins}>
                            <div className={st.col}>
                                {Object.entries(ANIMAL_GENERATION_NAMES).map(([key, value]) => (
                                    <div className={st.generationContainer} key={key}>
                                        <dt className={st.dt}>{key}</dt>
                                        <dt className={st.dt}>—</dt>
                                        <dd className={st.dd}>
                                            <span className={cn(value.color, st.generationText)}>
                                                <Trans
                                                    ns="OnboardingPage"
                                                    i18nKey={`slides.generation.generations.${value.name.toLowerCase()}`}
                                                />
                                            </span>
                                        </dd>
                                    </div>
                                ))}
                            </div>
                        </dl>
                        <div className={st.generationExampleContainer}>
                            <Text block as="span">
                                <Trans ns="OnboardingPage" i18nKey="slides.generation.text_2" />
                            </Text>
                            <div className={st.generationExample}>
                                <DuckTag title="Genesis" className={cn(st.contrast, 'bg-inverse')} />
                                <span className={st.symbol}>+</span>
                                <DuckTag title="Genesis" className={cn(st.contrast, 'bg-inverse')} />
                                <span className={st.symbol}>=</span>
                                <DuckTag title="Hero" className="bg-pink" />
                            </div>
                            <div className={st.generationExample}>
                                <DuckTag title="Genesis" className={cn(st.contrast, 'bg-inverse')} />
                                <span className={st.symbol}>+</span>
                                <DuckTag title="Lord" className="bg-primary" />
                                <span className={st.symbol}>=</span>
                                <DuckTag title="Magical" className="bg-green" />
                            </div>
                            <div className={st.generationExample}>
                                <DuckTag title="Genesis" className={cn(st.contrast, 'bg-inverse')} />
                                <span className={st.symbol}>+</span>
                                <DuckTag title="Magical" className="bg-green" />
                                <span className={st.symbol}>=</span>
                                <DuckTag title="Natural" className="bg-pink" />
                            </div>
                            <div className={st.generationExample}>
                                <DuckTag title="Hero" className="bg-pink" />
                                <span className={st.symbol}>+</span>
                                <DuckTag title="Magical" className="bg-green" />
                                <span className={st.symbol}>=</span>
                                <DuckTag title="Natural" className="bg-pink" />
                            </div>
                            <div className={st.generationExample}>
                                <DuckTag title="Lord" className="bg-primary" />
                                <span className={st.symbol}>+</span>
                                <DuckTag title="Magical" className="bg-green" />
                                <span className={st.symbol}>=</span>
                                <DuckTag title="Natural" className="bg-pink" />
                            </div>
                        </div>
                    </section>
                </TextBlock>
            }
            right={
                <DuckScheme
                    genotype={`${'D'.repeat(8)}-GR`}
                    className={st.duck}
                    geneClassName={st.gene}
                    animalType={AnimalType.TURTLES}
                    tags={
                        <>
                            <DuckTag transparent theme="light-green">
                                4% Rarity
                            </DuckTag>
                            <DuckTag theme="silver" size={isMobile ? 'small' : 'large'}>
                                Genesis
                            </DuckTag>
                            <DuckTag transparent theme="light-green">
                                Can Breed
                            </DuckTag>
                        </>
                    }
                />
            }
        />
    );
};

export default GenerationSlide;
