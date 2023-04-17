import { useEffect, useState } from 'react';

import productionService from '$/services/api/production';

const use100RarityEggProduction = (): string => {
    const [eggProduction, setEggProduction] = useState('...');

    useEffect(() => {
        productionService.getEggProduction(100).then(setEggProduction);
    }, []);

    return eggProduction;
};

export default use100RarityEggProduction;
