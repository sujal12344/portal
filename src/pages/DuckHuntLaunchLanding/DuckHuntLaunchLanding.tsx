import Header from './sections/Header';
import Intro from './sections/Intro';
import FirstStep from './sections/FirstStep';
import SecondStep from './sections/SecondStep';
import ThirdStep from './sections/ThirdStep';
import Socials from './sections/Socials';
import st from './DuckHuntLaunchLanding.module.css';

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
