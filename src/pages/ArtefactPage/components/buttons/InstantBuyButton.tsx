import { Trans } from 'react-i18next';
import { useRecoilValue } from 'recoil';

import useInstantBuy from '../../hooks/useInstantBuy';
import { disabledInstantBuyBtnAtom } from '../../state/view-states';
import ActionButton from './ActionButton';

const InstantBuyButton = (): JSX.Element => {
    const disabledInstantBuyBtn = useRecoilValue(disabledInstantBuyBtnAtom);
    const { instantBuy } = useInstantBuy();

    return (
        <ActionButton color="secondary" onClick={instantBuy} disabled={disabledInstantBuyBtn}>
            <Trans i18nKey="duckpage.auction.buy_now" />
        </ActionButton>
    );
};

export default InstantBuyButton;
