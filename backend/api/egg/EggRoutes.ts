import { getAssetID } from '$shared/domain/constants';
import axios from 'axios';
import express from 'express';

const EGG_ASSET_ID = getAssetID('EGG');

const EggRoutes = express.Router();

EggRoutes.get('/egg/supply/circulating', async (req, res) => {
    // debugger;
    const eggData = (await axios.get(`https://wavescap.com/api/asset/${EGG_ASSET_ID}.json`)).data;
    res.send((eggData.circulating / 1e8).toFixed(8));
});

EggRoutes.get('/egg/supply/total', async (req, res) => {
    // debugger;
    const eggData = (await axios.get(`https://wavescap.com/api/asset/${EGG_ASSET_ID}.json`)).data;
    res.send((eggData.totalSupply / 1e8).toFixed(8));
});

export default EggRoutes;
