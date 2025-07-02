import { DEPOSIT_WAVES_URL } from '$/constants';

import MainActionButton from './MainActionButton';

const DepositLink = (): JSX.Element => <MainActionButton title="buttons.deposit" external href={DEPOSIT_WAVES_URL} />;

export default DepositLink;
