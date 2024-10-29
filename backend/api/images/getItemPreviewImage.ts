import fs from 'fs';

import { isDevEnv } from '$shared/utils';

import auctionService from '../../services/AuctionService';
import { escapeHtml } from '../common';

import { API_URL } from '../../constants';

import { getDuckPreviewColorSubstrate } from './utils/colorSubstrate';
import { filesContent } from './utils/importFiles';
import { getEggPrice, getWavesPrice } from './utils/tokenPrice';

import artefactService from '../../services/ArtefactService';
import { formatCurrency, renderImage } from './getDuckPreviewImage';

export const getItemPreviewImage = async (id: string, auctionId?: string): Promise<string | void | Buffer> => {
    const item = await artefactService.getArtefactDetails(id);

    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();
    const currentPrice = item.onSale ? item.startPrice / 1e8 : 0 / 1e8;
    const priceParams = {
        priceType: auctionId ? 'SOLD FOR' : item.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * eggPrice),
        currencyName: item.eggSell || !item.onSale ? 'EGG' : 'WAVES',
        showOnSale: item.onSale ? 'block' : 'none',
        showInitialPrice: item.onSale ? 'block' : 'none',
    };
    let auctionDetails;
    if (item.auctionId) {
        auctionDetails = await auctionService.fetchAuctionDetails(auctionId);
        priceParams.price = auctionDetails.startPrice / 1e8;
        priceParams.currencyName = auctionDetails.eggSell ? 'EGG' : 'WAVES';
        if (auctionDetails.finalPrice) {
            priceParams.priceType = 'SOLD FOR';
            priceParams.showInitialPrice = 'none';
            priceParams.price = auctionDetails.finalPrice / 1e8;
        } else {
            priceParams.priceType = 'START PRICE';
            priceParams.showInitialPrice = 'block';
        }
        priceParams.priceInUsd = Math.round(
            auctionDetails.eggSell || !item.onSale ? priceParams.price * eggPrice : priceParams.price * wavesPrice,
        );
    }

    const renderParams = {
        itemUrl: `${API_URL}/v1/images/${item.name}.svg`,
        name: item.name,
        ...priceParams,
        priceInUsd: formatCurrency(priceParams.priceInUsd),
        substrateSVG: getDuckPreviewColorSubstrate('U'),
    };

    let itemPreviewBody = filesContent.itemArtefact;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            renderParams[key] && key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        itemPreviewBody = itemPreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./item-preview-output.html', itemPreviewBody, { encoding: 'utf8' });
    }

    return renderImage(itemPreviewBody);
};
