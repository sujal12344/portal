import { generatePath } from 'react-router-dom';

import { ROUTES } from '$/constants';

const getDepositTabId = (timeStart: number): string => generatePath(ROUTES.BUY_EGG_DEPOSIT, { id: timeStart });

export default getDepositTabId;
