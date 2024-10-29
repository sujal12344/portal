import cn from 'classnames';
import dayjs from 'dayjs';
import { RefObject, useCallback, useMemo, useRef, useState, VFC } from 'react';
import { Tooltip } from 'reactstrap';

import { getHuntOnboardingWasCompleted, setHuntOnboardingWasCompleted } from '$/browser/localStorage';
import Button from '$/components/common/Button';
import Timer, { TimeFormatsEnum } from '$/components/common/Timer';

import goldenEgg from '../../assets/golden-egg.png';
import stepInfo from './config';
import st from './Onboarding.module.scss';

interface Props {
    canShow: boolean;
    loginRef: RefObject<HTMLElement>;
    perDayRef: RefObject<HTMLElement>;
    capacityRef: RefObject<HTMLElement>;
    earnedRef: RefObject<HTMLElement>;
}

const deadline = dayjs().add(12, 'hours').toISOString();

const Onboarding: VFC<Props> = ({ canShow, loginRef, perDayRef, capacityRef, earnedRef }) => {
    const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(getHuntOnboardingWasCompleted());
    const [stepIndex, setStepIndex] = useState(0);
    const isLastStep = stepIndex === stepInfo.length - 1;
    const containerRef = useRef(null);
    const youRef = useRef(null);
    const eggRef = useRef(null);

    const targets = useMemo(
        () => [youRef, loginRef, eggRef, perDayRef, capacityRef, earnedRef, eggRef],
        [capacityRef, earnedRef, loginRef, perDayRef],
    );

    const handleNextStep = useCallback(() => {
        setStepIndex((value) => Math.min(value + 1, stepInfo.length));
    }, []);

    const handleCloseOnboarding = useCallback(() => {
        setIsOnboardingCompleted(true);
        setHuntOnboardingWasCompleted();
    }, []);

    return (
        <div ref={containerRef} className={cn(st.container, { [st.show]: canShow && !isOnboardingCompleted })}>
            <div ref={youRef} className={st.you} />

            <Tooltip
                container={containerRef}
                innerClassName={cn(st.tooltipInner, st.timer)}
                popperClassName={cn(st.tooltip, st.timer)}
                isOpen={!isOnboardingCompleted && stepIndex === 6}
                target={targets[6]}
                placement="bottom"
            >
                Dissapears in
                <br />
                <Timer format={TimeFormatsEnum.HH_MM_SS} deadline={deadline} />
            </Tooltip>

            <img ref={eggRef} className={cn(st.egg, st.eggOne)} src={goldenEgg} alt="" />

            <img className={cn(st.egg, st.eggTwo)} src={goldenEgg} alt="" />

            <img className={cn(st.egg, st.eggThree)} src={goldenEgg} alt="" />

            {!isLastStep && (
                <Button color="yellow" onClick={handleNextStep} className={st.button} fluid>
                    Next
                </Button>
            )}

            {isLastStep && (
                <Button onClick={handleCloseOnboarding} className={cn(st.button, st.finish)} fluid>
                    Start the hunt
                </Button>
            )}

            <Tooltip
                key={stepIndex}
                container={containerRef}
                innerClassName={st.tooltipInner}
                popperClassName={st.tooltip}
                isOpen={canShow && !isOnboardingCompleted}
                target={targets[stepIndex]}
                placement={stepInfo[stepIndex].position}
            >
                {stepInfo[stepIndex].text}
            </Tooltip>
        </div>
    );
};

export default Onboarding;
