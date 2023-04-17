import React from 'react';
import { Trans } from 'react-i18next';

import useAuctionHandlers from '../../hooks/useAuctionHandlers';
import ActionButton from './ActionButton';

const OpenAuctionPanelButton = (): JSX.Element => {
    const { toggleStartAuction } = useAuctionHandlers();

    return (
        <ActionButton onClick={toggleStartAuction}>
            <Trans i18nKey="duckpage.start_auction" />
        </ActionButton>
    );
};

export default OpenAuctionPanelButton;
