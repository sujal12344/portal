import express from 'express';
import { ItemPropsModel } from '../../../cache-common/models';
import { configService } from '../../../cache-common/ConfigService';
import axios from 'axios';
import itemsRepository from '../repositories/items';
import { StateData } from '../types';

export const mantlesRouter = express.Router();
const NODE_URL = configService.getValue('NODE_URL');
const MANTLE_DAPP_ADDRESS = configService.getValue('MANTLE_DAPP_ADDRESS');

mantlesRouter.patch('/', async (req, res) => {
    try {
        console.info('Starting to Sync Mantles Data');
        const allMantles = await ItemPropsModel.find();
        console.info('Amount of Mantles: ', allMantles.length);

        const response = await axios.get(`${NODE_URL}/addresses/data/${MANTLE_DAPP_ADDRESS}`);
        const mantleData = response.data;

        for (const mantle of allMantles) {
            const assetId = mantle.assetId;
            const levelRegex = new RegExp(`mantle_artefactId_${assetId}.*_level$`);
            const statusRegex = new RegExp(`^address_.*_artefact_mantle_artefactId_${assetId}_status$`);
            const ownerRegex = new RegExp(`mantle_artefactId_${assetId}_owner$`);
            const nftRegex = new RegExp(`artefactId_${assetId}_nft$`);
            const nftStatusRegex = new RegExp(`^artefact_ mantle_artefactId_${assetId}_status$`);
            const eggInvestedRegex = new RegExp(`^artefact_mantle_artefactId_${assetId}_invested`);

            const level = mantleData.find((data: StateData) => levelRegex.test(data.key))?.value;
            const status = mantleData.find((data: StateData) => statusRegex.test(data.key))?.value;
            const owner = mantleData.find((data: StateData) => ownerRegex.test(data.key))?.value;
            const nft = mantleData.find((data: StateData) => nftRegex.test(data.key))?.value;
            const nftStatus = mantleData.find((data: StateData) => nftStatusRegex.test(data.key))?.value;
            const eggInvested = mantleData.find((data: StateData) => eggInvestedRegex.test(data.key))?.value;

            await itemsRepository.upsertMantleProps(assetId, { level, status, owner, nft, nftStatus, eggInvested });
        }

        return res.status(200).json({ message: 'All mantles have been updated' });
    } catch (err) {
        console.error('[ERROR][SYNC MANTLES]', err);
    }
});
