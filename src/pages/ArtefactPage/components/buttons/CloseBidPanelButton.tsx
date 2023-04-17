import React from 'react';
import { Trans } from 'react-i18next';

import usePlaceBidHandlers from '../../hooks/usePlaceBidHandlers';
import ActionButton from './ActionButton';

const CloseBidPanelButton = (): JSX.Element => {
    const { togglePlaceBid } = usePlaceBidHandlers();

    return (
        <ActionButton color="secondary" onClick={togglePlaceBid}>
            <Trans i18nKey="common.cancel" />
        </ActionButton>
    );
};

export default CloseBidPanelButton;
