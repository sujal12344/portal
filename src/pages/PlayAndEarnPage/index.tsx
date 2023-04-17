import React, { useCallback } from 'react';
import { useHistory } from 'react-router-dom';

import Overlay from '$/components/Overlay';
import { ROUTES } from '$/constants';

import Metaverse from './Metaverse';
import st from './PlayAndEarnPage.module.scss';

const PlayAndEarnPage = (): JSX.Element => {
    const history = useHistory();

    const handleClose = useCallback(() => {
        const hasHistory = history.length > 1;

        if (hasHistory) {
            history.push(ROUTES.FARM);
        } else {
            history.push(ROUTES.HOME);
        }
    }, [history]);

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
