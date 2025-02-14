import { Router, Request, Response } from 'express';
import { configService } from '../../../cache-common/ConfigService';
import axios from 'axios';
import itemsRepository from '../repositories/items';

export const fpBoostersRouter = Router();
const NODE_URL = configService.getValue('NODE_URL');
const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');
fpBoostersRouter.patch('/', async (req: Request, res: Response) => {
    const response = await axios.get(
        `${NODE_URL}/addresses/data/${WEARABLES_DAPP_ADDRESS}?matches=.%2A(boost_ART).%2A`,
    );
    const boosters = response.data;

    if (boosters.length > 0) {
        boosters.map(async (booster) => {
            if (booster.key.includes('ART-XSCARF')) {
                return itemsRepository.upsertItemsBooster({
                    name: booster.key.replace('boost_', ''),
                    value: 690, // doing it because on data-keys it is currently 0. But this doens't matter for this.
                });
            }

            await itemsRepository.upsertItemsBooster({
                name: booster.key.replace('boost_', ''),
                value: Number(booster.value),
            });
        });
    }
    res.status(200).send({ message: 'FP Boost updated successfully' });
});

export default fpBoostersRouter;
