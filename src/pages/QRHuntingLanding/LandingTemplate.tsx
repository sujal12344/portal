import { ReactNode } from 'react';

import { useTurnOffIntercom } from '$/hooks/useTurnOffIntercom';

import Header from './components/Header';
import WavesDucks from './components/WavesDucks';
import Rewards from './components/Rewards';
import HowToUse from './components/HowToUse';
import Footer from './components/Footer';
import DuckHunting from './components/DuckHunting';
import ConfidentialityModal from './components/ConfidentialityModal';
import GradientBackground from './components/GradientBackground';
import ClaimEntry from './components/ClaimEntry';
import st from './LandingQrHunt.module.scss';

type Props = {
    firstScreen: ReactNode;
};

const LandingTemplate = ({ firstScreen }: Props): JSX.Element => {
    useTurnOffIntercom();

    return (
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
};

export default LandingTemplate;
