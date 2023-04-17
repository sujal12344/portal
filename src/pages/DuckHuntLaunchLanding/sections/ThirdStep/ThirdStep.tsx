import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';

import StepDescription from '../../components/StepDescription';
import SUBMIT_LINK from '../../constants';
import st from './ThirdStep.module.css';

const ThirdStep = (): JSX.Element => (
    <section className={st.wrapper}>
        <div className={st.container}>
            <StepDescription
                number={3}
                title="landing_hunt_launch.step_3.title"
                text="landing_hunt_launch.step_3.title"
            />

            <Button withoutRadius fluid external color="yellow" className={st.button} href={SUBMIT_LINK}>
                <Trans i18nKey="landing_hunt_launch.step_3.buttons.submit" />
            </Button>
        </div>
    </section>
);

export default ThirdStep;
