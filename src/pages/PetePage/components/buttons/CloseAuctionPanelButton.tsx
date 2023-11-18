import React from 'react';
import { Trans } from 'react-i18next';

import useAuctionHandlers from '../../hooks/useAuctionHandlers';
import ActionButton from './ActionButton';

const CloseAuctionPanelButton = (): JSX.Element => {
    const { toggleStartAuction } = useAuctionHandlers();

    return (
        <ActionButton color="secondary" onClick={toggleStartAuction}>
            <Trans i18nKey="common.cancel" />
        </ActionButton>
    );
};

export default CloseAuctionPanelButton;
