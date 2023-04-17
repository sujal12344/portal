import { VFC } from 'react';

import SimpleCardsList from '../../components/SimpleCardsList';
import StepDescription from '../../components/StepDescription';
import st from './SecondStep.module.scss';

const SecondStep: VFC = () => (
    <div className={st.container}>
        <StepDescription
            className={st.description}
            number={2}
            title="duck_hunt_landing.second_step.title"
            text="duck_hunt_landing.second_step.description"
        />

        <SimpleCardsList />
    </div>
);

export default SecondStep;
