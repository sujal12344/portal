import { Trans } from 'react-i18next';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './NextStepSlide.module.scss';
import { IMAGES_SERVICE_URL, ROUTES } from '$/constants';
import { ONBOARDING } from '$/browser/localStorage';
import useLocalStorage from '$/hooks/local-storage';

const NextStepSlide = (): JSX.Element => {
    const caesarJackpotEagle = `${IMAGES_SERVICE_URL}/api/images/EAGL-WWCAESAR-JU.svg`;
    const [, setOnboardingWasCompleted] = useLocalStorage(ONBOARDING);

    const onClick = () => {
        setOnboardingWasCompleted('true');
    };

    return (
        <TwoPartsTemplate
            className={st.container}
            rightClassName={st.right}
            left={
                <TextBlock
                    className={st.textBlock}
                    title={<Trans ns="OnboardingPage" i18nKey="slides.next_step.title" />}
                >
                    <p>
                        <Trans ns="OnboardingPage" i18nKey={'slides.next_step.text_1'} />
                    </p>
                    <br />
                    <div>
                        <span>
                            <Trans ns="OnboardingPage" i18nKey="slides.next_step.link_1" />{' '}
                        </span>
                        <a href={ROUTES.HATCH_DUCK} onClick={onClick} target="_blank" rel="noopener noreferrer">
                            <Trans ns="OnboardingPage" i18nKey="slides.next_step.page_name_1" />
                        </a>
                        .
                    </div>
                    <br />
                    <div>
                        <span>
                            <Trans ns="OnboardingPage" i18nKey="slides.next_step.link_2" />{' '}
                        </span>
                        <a href={ROUTES.MARKETPLACE_OFFERS} onClick={onClick} target="_blank" rel="noopener noreferrer">
                            <Trans i18nKey="header.marketplace" />
                        </a>
                        .
                    </div>
                    <br />
                    <div>
                        <span>
                            <Trans ns="OnboardingPage" i18nKey="slides.next_step.link_3" />{' '}
                        </span>
                        <a
                            href={ROUTES.PLAY_AND_EARN_MODAL}
                            onClick={onClick}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Trans ns="OnboardingPage" i18nKey="slides.next_step.page_name_2" />
                        </a>
                        .
                    </div>
                    <br />
                    <p onClick={onClick}>
                        <Trans
                            ns="OnboardingPage"
                            i18nKey="slides.next_step.text_2"
                            components={{
                                text: <a href={ROUTES.NEW_FARM} target="_blank" rel="noopener noreferrer" />,
                            }}
                        />
                    </p>
                </TextBlock>
            }
            right={<img className={st.img} src={caesarJackpotEagle} alt="Caesar Jackpot" />}
        />
    );
};

export default NextStepSlide;
