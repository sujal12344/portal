import { roundAmount } from '$shared/domain/amounts';

import { TradeData } from './types';

const getExchangeRate = ({ toCount, cryptoType, fromCount }: TradeData): number =>
    fromCount ? roundAmount(Number(toCount) / Number(fromCount), cryptoType) : 0;

export default getExchangeRate;
