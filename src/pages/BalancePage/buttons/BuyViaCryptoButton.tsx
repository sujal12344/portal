import { ROUTES } from '$/constants';

import MainActionButton from './MainActionButton';

const BuyViaCryptoButton = (): JSX.Element => (
    <MainActionButton title="buttons.buy_with_crypto" href={ROUTES.BUY_EGG} />
);

export default BuyViaCryptoButton;
