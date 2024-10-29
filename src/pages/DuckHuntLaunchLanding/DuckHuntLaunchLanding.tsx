import st from './DuckHuntLaunchLanding.module.css';
import FirstStep from './sections/FirstStep';
import Header from './sections/Header';
import Intro from './sections/Intro';
import SecondStep from './sections/SecondStep';
import Socials from './sections/Socials';
import ThirdStep from './sections/ThirdStep';

const DuckHuntLaunchLanding = (): JSX.Element => (
    <div className={st.wrapper}>
        <div className={st.container}>
            <Header />

            <Intro />

            <FirstStep />

            <SecondStep />

            <ThirdStep />

            <Socials />
        </div>
    </div>
);

export default DuckHuntLaunchLanding;
