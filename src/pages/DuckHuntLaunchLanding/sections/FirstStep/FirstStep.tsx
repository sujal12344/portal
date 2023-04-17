import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';

import StepDescription from '../../components/StepDescription';
import SUBMIT_LINK from '../../constants';
import st from './FirstStep.module.css';

const FirstStep = (): JSX.Element => (
    <section className={st.wrapper}>
        <div className={st.container}>
            <StepDescription
                number={1}
                title="landing_hunt_launch.step_1.title"
                text="landing_hunt_launch.step_1.text"
            />

            <Button withoutRadius fluid external color="yellow" className={st.button} href={SUBMIT_LINK}>
                <Trans i18nKey="landing_hunt_launch.step_1.buttons.submit" />
            </Button>
        </div>
    </section>
);

export default FirstStep;
