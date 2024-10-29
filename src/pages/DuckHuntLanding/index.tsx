import { VFC } from 'react';

import Container from '$/components/duck-hunt/Container';

import st from './DuckHuntLanding.module.scss';
import Gradient from './components/Gradient';
import JoinContainer from './components/JoinContainer';
import AboutSpice from './sections/AboutSpice';
import Description from './sections/Description';
import FirstStep from './sections/FirstStep';
import Footer from './sections/Footer';
import Intro from './sections/Intro';
import Metaverse from './sections/Metaverse';
import SecondStep from './sections/SecondStep';
import Socials from './sections/Socials';
import ThirdStep from './sections/ThirdStep';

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
