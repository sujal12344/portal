import fs from 'fs';

import { isDevEnv } from '$shared/utils';

import { escapeHtml } from '../common';

import { API_URL } from '../../constants';

import { getDuckPreviewColorSubstrate } from './utils/colorSubstrate';
import { engLanguageCustomFile, engLanguageFile, filesContent } from './utils/importFiles';
import { getEggPrice, getWavesPrice } from './utils/tokenPrice';

import { formatCurrency, renderImage } from './getDuckPreviewImage';
import cacheService from '../../services/CacheService';
import scanService from '../../services/ScanService';

const getNestedValue = (obj, path) => {
    return path.split('.').reduce((acc, key) => acc && acc[key], obj);
};

export const getItemPreviewImage = async (id: string): Promise<string | void | Buffer> => {
    const item = await cacheService.fetchItem(id);
    const marketSignature = await scanService.fetchItemsMarketSignature(item.name);

    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();

    const auctionData = await cacheService.fetchAuctionByNftId(item.assetId);
    const finalPrice = auctionData?.bids.find((bind) => bind.status === 'finished')?.amount;
    const price = (finalPrice || auctionData?.startPrice || marketSignature.marketPrice) / 1e8;
    const priceParams = {
        priceType:
            auctionData?.status === 'finished'
                ? 'SOLD FOR'
                : auctionData?.status === 'open'
                  ? 'START PRICE'
                  : 'MARKET PRICE',
        price,
        priceInUsd: auctionData?.currency === 'EGG' ? price * eggPrice : price * wavesPrice,
        currencyName: auctionData?.currency || 'WAVES',
        showOnSale: 'block',
        showInitialPrice: finalPrice ? 'none' : 'block',
    };

    const renderParams = {
        itemUrl: `${API_URL}/v1/images/${item.name}.svg`,
        name: getNestedValue(engLanguageCustomFile('ArtefactsTypes'), `${item.name}.title`),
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
