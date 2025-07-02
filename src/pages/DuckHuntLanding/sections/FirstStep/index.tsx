import { VFC } from 'react';

import demoPoster from '../../assets/demo-poster.jpg';
import demoVideoMp4 from '../../assets/demo.mp4';
import StepDescription from '../../components/StepDescription';
import st from './FirstStep.module.scss';

const FirstStep: VFC = () => {
    return (
        <div className={st.container}>
            <StepDescription number={1} title="first_step.title" text="first_step.description" />

            <div className={st.videoWrapper}>
                <video autoPlay muted loop className={st.video} poster={demoPoster}>
                    <source src={demoVideoMp4} type="video/mp4" />
                </video>
            </div>
        </div>
    );
};

export default FirstStep;
