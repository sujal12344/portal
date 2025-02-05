import { useCallback } from 'react';
import { useHistory } from 'react-router-dom';

import Overlay from '$/components/Overlay';
import { ROUTES } from '$/constants';

import Metaverse from './Metaverse';
import st from './PlayAndEarnPage.module.scss';
import useAuth from '$/hooks/useAuth';

const PlayAndEarnPage = (): JSX.Element => {
    const history = useHistory();
    const { userAddress } = useAuth();

    const handleClose = useCallback(() => {
        const hasHistory = history.length > 1;

        if (hasHistory) {
            history.push({
                pathname: ROUTES.NEW_FARM,
                state: { address: userAddress, tab: 'all' },
            });
        } else {
            history.push(ROUTES.HOME);
        }
    }, [history, userAddress]);

    return (
        <Overlay
            showLogo
            isShown
            title="Play&Earn"
            onClose={handleClose}
            containerClassName={st.modal}
            titleClassName={st.modalTitle}
            titleContainerClassName={st.modalTitleContainer}
        >
            <Metaverse />
        </Overlay>
    );
};

export default PlayAndEarnPage;
