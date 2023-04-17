import Text from '$/components/common/Text';

import emojiMobile from '../../assets/mobile.png';
import emojiRunner from '../../assets/runner.png';
import template1Img from '../../assets/template-1.jpg';
import template2Img from '../../assets/template-2.jpg';
import StepDescription from '../../components/StepDescription';
import TemplateCard from '../../components/TemplateCard';
import st from './SecondStep.module.css';

const SecondStep = (): JSX.Element => (
    <section className={st.wrapper}>
        <div className={st.container}>
            <StepDescription
                number={2}
                title="landing_hunt_launch.step_2.title"
                text="landing_hunt_launch.step_2.text"
            />

            <div className={st.cards}>
                <TemplateCard
                    color="green"
                    title="landing_hunt_launch.step_2.cards.easy.title"
                    difficulty="landing_hunt_launch.step_2.cards.easy.values.difficulty"
                    kitNeeded="landing_hunt_launch.step_2.cards.easy.values.kitNeeded"
                    time="landing_hunt_launch.step_2.cards.easy.values.time"
                    reward={20}
                    imgSrc={emojiMobile}
                    className={st.card}
                >
                    <Text as="p" className={st.text}>
                        Just set up your phone in landscape mode and shoot a video telling the world about:
                    </Text>

                    <ul className={st.list}>
                        <li className={st.item}>How much you love Waves Ducks</li>
                        <li className={st.item}>Any funny situations you got into while playing the game</li>
                        <li className={st.item}>Any good strategies for hunting</li>
                    </ul>

                    <img className={st.img} src={template1Img} alt="" />
                </TemplateCard>

                <TemplateCard
                    color="red"
                    title="landing_hunt_launch.step_2.cards.hard.title"
                    difficulty="landing_hunt_launch.step_2.cards.hard.values.difficulty"
                    kitNeeded="landing_hunt_launch.step_2.cards.hard.values.kitNeeded"
                    time="landing_hunt_launch.step_2.cards.hard.values.time"
                    reward={40}
                    imgSrc={emojiRunner}
                    className={st.card}
                >
                    <Text as="p">
                        We want to see you out in the world playing the game, shoot a short video of the different
                        stages to catching an egg and getting your rewards
                    </Text>

                    <img className={st.img} src={template2Img} alt="" />
                </TemplateCard>
            </div>
        </div>
    </section>
);

export default SecondStep;
