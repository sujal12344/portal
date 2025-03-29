import { Trans } from 'react-i18next';
import useCancelAuction from '../../hooks/useCancelAuction';
import ActionButton from './ActionButton';

const CancelAuctionButton = (): JSX.Element => {
    const { tryCancelAuction } = useCancelAuction();

    return (
        <ActionButton onClick={tryCancelAuction}>
            <Trans i18nKey="artefact.cancel_auction" />
        </ActionButton>
    );
};

export default CancelAuctionButton;
