import { FC } from 'react';
import { useRecoilValue } from 'recoil';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';

import { timerIsFinishedAtom } from '../../states';
import st from './JoinContainer.module.scss';

const JoinContainer: FC = ({ children }) => {
    const timerIsFinished = useRecoilValue(timerIsFinishedAtom);

    return (
        <div className={st.container}>
            <div className={st.wrapper}>
                {timerIsFinished && (
                    <Button color="yellow" size="small" className={st.button} href={ROUTES.HUNT_MAP}>
                        Join
                    </Button>
                )}
            </div>

            {children}
        </div>
    );
};

export default JoinContainer;
