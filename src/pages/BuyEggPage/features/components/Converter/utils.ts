import { roundAmount } from '$shared/domain/amounts';

import { ExchangeData } from '../../types';

const getExchangeRate = ({ cryptoCount, cryptoType, eggsCount }: ExchangeData): number =>
    eggsCount ? roundAmount(Number(cryptoCount) / Number(eggsCount), cryptoType) : 0;

export default getExchangeRate;
