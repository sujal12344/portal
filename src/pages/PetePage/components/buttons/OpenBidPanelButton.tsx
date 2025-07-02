import { Trans } from 'react-i18next';

import usePlaceBidHandlers from '../../hooks/usePlaceBidHandlers';
import ActionButton from './ActionButton';

const OpenBidPanelButton = (): JSX.Element => {
    const { togglePlaceBid } = usePlaceBidHandlers();

    return (
        <ActionButton onClick={togglePlaceBid}>
            <Trans ns="AnimalPage" i18nKey="place_a_bid" />
        </ActionButton>
    );
};

export default OpenBidPanelButton;
