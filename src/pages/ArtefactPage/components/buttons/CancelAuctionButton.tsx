import React from 'react';
import { Button } from 'reactstrap';

import useCancelAuction from '../../hooks/useCancelAuction';

const CancelAuctionButton = (): JSX.Element => {
    const { tryCancelAuction } = useCancelAuction();

    return (
        <Button className="main-info__header-button" onClick={tryCancelAuction}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 4l-8 8M4 4l8 8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </Button>
    );
};

export default CancelAuctionButton;
