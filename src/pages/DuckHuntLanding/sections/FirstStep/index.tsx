import { VFC } from 'react';

import demoVideoMp4 from '../../assets/demo.mp4';
import demoPoster from '../../assets/demo-poster.jpg';
import StepDescription from '../../components/StepDescription';
import st from './FirstStep.module.scss';

const FirstStep: VFC = () => (
    <div className={st.container}>
        <StepDescription
            number={1}
            title="duck_hunt_landing.first_step.title"
            text="duck_hunt_landing.first_step.description"
        />

        <div className={st.videoWrapper}>
            <video autoPlay muted loop className={st.video} poster={demoPoster}>
                <source src={demoVideoMp4} type="video/mp4" />
            </video>
        </div>
    </div>
);

export default FirstStep;
