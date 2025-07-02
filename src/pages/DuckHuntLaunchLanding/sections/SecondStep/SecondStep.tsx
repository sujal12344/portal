import { useTranslation } from 'react-i18next';
import Text from '$/components/common/Text';

import emojiMobile from '../../assets/mobile.png';
import emojiRunner from '../../assets/runner.png';
import template1Img from '../../assets/template-1.jpg';
import template2Img from '../../assets/template-2.jpg';
import StepDescription from '../../components/StepDescription';
import TemplateCard from '../../components/TemplateCard';
import st from './SecondStep.module.css';

const SecondStep = (): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    return (
        <section className={st.wrapper}>
            <div className={st.container}>
                <StepDescription number={2} title="step_2.title" text="step_2.text" />

                <div className={st.cards}>
                    <TemplateCard
                        color="green"
                        title="step_2.cards.easy.title"
                        difficulty="step_2.cards.easy.values.difficulty"
                        kitNeeded="step_2.cards.easy.values.kitNeeded"
                        time="step_2.cards.easy.values.time"
                        reward={20}
                        imgSrc={emojiMobile}
                        className={st.card}
                    >
                        <Text as="p" className={st.text}>
                            {t('step_2.cards.easy.text')}
                        </Text>

                        <ul className={st.list}>
                            <li className={st.item}>{t('step_2.cards.easy.list.0')}</li>
                            <li className={st.item}>{t('step_2.cards.easy.list.1')}</li>
                            <li className={st.item}>{t('step_2.cards.easy.list.2')}</li>
                        </ul>

                        <img className={st.img} src={template1Img} alt="" />
                    </TemplateCard>

                    <TemplateCard
                        color="red"
                        title="step_2.cards.hard.title"
                        difficulty="step_2.cards.hard.values.difficulty"
                        kitNeeded="step_2.cards.hard.values.kitNeeded"
                        time="step_2.cards.hard.values.time"
                        reward={40}
                        imgSrc={emojiRunner}
                        className={st.card}
                    >
                        <Text as="p">{t('step_2.cards.hard.text')}</Text>

                        <img className={st.img} src={template2Img} alt="" />
                    </TemplateCard>
                </div>
            </div>
        </section>
    );
};

export default SecondStep;
