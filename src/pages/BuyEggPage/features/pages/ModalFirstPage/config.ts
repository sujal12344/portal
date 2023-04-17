import { TFunction } from 'react-i18next';

import { BuyVariants } from '../../types';

const getOptions = (t: TFunction): Array<{ name: BuyVariants; title: string }> => [
    {
        name: BuyVariants.CRYPTO,
        title: t('buy_egg.modal.buy_variants.crypto'),
    },
    {
        name: BuyVariants.BANK_CARD,
        title: t('buy_egg.modal.buy_variants.bank_card'),
    },
    {
        name: BuyVariants.EXCHANGERS,
        title: t('buy_egg.modal.buy_variants.exchanges'),
    },
];

export default getOptions;
