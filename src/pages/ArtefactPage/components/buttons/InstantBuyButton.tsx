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
            <Trans ns="AnimalPage" i18nKey="auction.buy_now" />
        </ActionButton>
    );
};

export default InstantBuyButton;
