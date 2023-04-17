import { useSetRecoilState } from 'recoil';

import Timer, { TimeFormatsEnum } from '$/components/common/Timer';

import { useQrHuntContext } from '../../QrHuntContext';
import isFinishedAtom from '../../state/isFinishedAtom';

const LandingTimer = (): JSX.Element => {
    const { end } = useQrHuntContext();
    const setIsFinished = useSetRecoilState(isFinishedAtom);

    return (
        <Timer
            onFinished={() => setIsFinished(true)}
            finishText="Finished"
            deadline={end}
            format={TimeFormatsEnum.HH__MM__SS}
        />
    );
};

export default LandingTimer;
