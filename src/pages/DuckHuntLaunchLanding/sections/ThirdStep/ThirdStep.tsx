import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';

import StepDescription from '../../components/StepDescription';
import SUBMIT_LINK from '../../constants';
import st from './ThirdStep.module.css';

const ThirdStep = (): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    return (
        <section className={st.wrapper}>
            <div className={st.container}>
                <StepDescription number={3} title="step_3.title" text="step_3.title" />

                <Button withoutRadius fluid external color="yellow" className={st.button} href={SUBMIT_LINK}>
                    {t('step_3.buttons.submit')}
                </Button>
            </div>
        </section>
    );
};

export default ThirdStep;
