import { Trans } from 'react-i18next';

import duckElon from '$/assets/svg/ducks/elon.svg';
import Text from '$/components/common/Text';
import useWindowSize from '$/hooks/useWindowSize';

import DuckScheme from '../../components/DuckScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './GenerationSlide.module.scss';

const GenerationSlide = (): JSX.Element => {
    const { isMobile } = useWindowSize();
    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.generation.title" />}>
                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.generation.text_1" />
                    </Text>

                    <br />

                    <dl className={st.termins}>
                        <div className={st.col}>
                            <div>
                                <dt className={st.dt}>G</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.genesis" />
                                </dd>
                            </div>
                            <div>
                                <dt className={st.dt}>H</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.hero" />
                                </dd>
                            </div>
                            <div>
                                <dt className={st.dt}>I</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.ideal" />
                                </dd>
                            </div>
                            <div>
                                <dt className={st.dt}>K</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.knight" />
                                </dd>
                            </div>
                        </div>

                        <div className={st.col}>
                            <div>
                                <dt className={st.dt}>L</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.lord" />
                                </dd>
                            </div>
                            <div>
                                <dt className={st.dt}>M</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.magical" />
                                </dd>
                            </div>
                            <div>
                                <dt className={st.dt}>N</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.natural" />
                                </dd>
                            </div>
                            <div>
                                <dt className={st.dt}>O</dt>
                                <dd className={st.dd}>
                                    <Trans i18nKey="onboarding.slides.generation.generations.obstinate" />
                                </dd>
                            </div>
                        </div>
                    </dl>

                    <br />

                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.generation.text_2" />
                    </Text>
                </TextBlock>
            }
            right={
                <DuckScheme
                    genotype="AAAAAAAA-GY"
                    duckName="Elon #00001"
                    imgSrc={duckElon}
                    className={st.duck}
                    geneClassName={st.gene}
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
