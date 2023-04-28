import { roundAmount } from '$shared/domain/amounts';

import { TradeData } from './types';

const getExchangeRate = ({ toCount, cryptoTo, fromCount }: TradeData): number =>
    fromCount ? roundAmount(Number(toCount) / Number(fromCount), cryptoTo) : 0;

export default getExchangeRate;
