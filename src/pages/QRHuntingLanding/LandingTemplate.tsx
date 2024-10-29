import { ReactNode } from 'react';

import st from './LandingQrHunt.module.scss';
import ClaimEntry from './components/ClaimEntry';
import ConfidentialityModal from './components/ConfidentialityModal';
import DuckHunting from './components/DuckHunting';
import Footer from './components/Footer';
import GradientBackground from './components/GradientBackground';
import Header from './components/Header';
import HowToUse from './components/HowToUse';
import Rewards from './components/Rewards';
import WavesDucks from './components/WavesDucks';

type Props = {
    firstScreen: ReactNode;
};

const LandingTemplate = ({ firstScreen }: Props): JSX.Element => (
    <div className={st.container}>
        <Header />

        <GradientBackground />

        {firstScreen}

        <WavesDucks />

        <Rewards />

        <HowToUse />

        <DuckHunting />

        <Footer />

        <ConfidentialityModal />

        <ClaimEntry />
    </div>
);

export default LandingTemplate;
