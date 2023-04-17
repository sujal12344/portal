import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import duckElon from '$/assets/svg/ducks/elon.svg';

import DuckScheme from '../../components/DuckScheme';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import DuckTag from '../../components/DuckTag';
import st from './ColorSlide.module.scss';

const ColorSlide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.color.title" />}>
                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.color.text_1" />
                </Text>

                <br />

                <dl className={st.termins}>
                    <div className={st.col}>
                        <div>
                            <dt className={st.dt}>R</dt>
                            <dd className={st.dd}>
                                <Trans i18nKey="onboarding.slides.color.colors.red" />
                            </dd>
                        </div>
                        <div>
                            <dt className={st.dt}>Y</dt>
                            <dd className={st.dd}>
                                <Trans i18nKey="onboarding.slides.color.colors.yellow" />
                            </dd>
                        </div>
                    </div>

                    <div className={st.col}>
                        <div>
                            <dt className={st.dt}>G</dt>
                            <dd className={st.dd}>
                                <Trans i18nKey="onboarding.slides.color.colors.green" />
                            </dd>
                        </div>
                        <div>
                            <dt className={st.dt}>B</dt>
                            <dd className={st.dd}>
                                <Trans i18nKey="onboarding.slides.color.colors.blue" />
                            </dd>
                        </div>
                    </div>
                </dl>

                <br />

                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.color.text_2" />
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
                        <DuckTag transparent theme="silver">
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

export default ColorSlide;
