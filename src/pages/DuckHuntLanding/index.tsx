import { VFC } from 'react';

import Container from '$/components/duck-hunt/Container';

import JoinContainer from './components/JoinContainer';
import Gradient from './components/Gradient';
import Intro from './sections/Intro';
import Description from './sections/Description';
import FirstStep from './sections/FirstStep';
import SecondStep from './sections/SecondStep';
import AboutSpice from './sections/AboutSpice';
import ThirdStep from './sections/ThirdStep';
import Metaverse from './sections/Metaverse';
import Socials from './sections/Socials';
import Footer from './sections/Footer';
import st from './DuckHuntLanding.module.scss';

const DuckHuntLanding: VFC = () => (
    <Container className={st.container}>
        <Intro />

        <Description />

        <JoinContainer>
            <Gradient>
                <FirstStep />

                <SecondStep />

                <AboutSpice />

                <ThirdStep />
            </Gradient>

            <Metaverse />
        </JoinContainer>

        <Socials />

        <Footer />
    </Container>
);

export default DuckHuntLanding;
