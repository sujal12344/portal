import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import Overlay from '$/components/Overlay';
import { ROUTES } from '$/constants';

import Metaverse from './Metaverse';
import st from './PlayAndEarnPage.module.scss';

const PlayAndEarnPage = (): JSX.Element => {
    const navigate = useNavigate();

    const handleClose = useCallback(() => {
        const hasHistory = window.history.length > 1;

        if (hasHistory) {
            navigate(ROUTES.WELCOME);
        } else {
            navigate(ROUTES.HOME);
        }
    }, [navigate]);

    return (
        <Overlay
            showLogo
            isShown
            title="Play & Earn"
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
