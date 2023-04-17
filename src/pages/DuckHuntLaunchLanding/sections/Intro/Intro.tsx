import introImg from '../../assets/intro.svg';
import introEmojiImg from '../../assets/intro-emoji.png';
import st from './Intro.module.css';

const Intro = (): JSX.Element => (
    <section className={st.wrapper}>
        <div className={st.container}>
            <img className={st.img} src={introImg} alt="" />

            <img className={st.emoji} src={introEmojiImg} alt="" />
        </div>
    </section>
);

export default Intro;
