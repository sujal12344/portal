import fs from 'fs';
import { isDevEnv } from '$shared/utils';

import { escapeHtml } from '../common';
import scanService from '../../services/ScanService';
import auctionService from '../../services/AuctionService';

import { IMAGES_SERVICE_URL } from '../../constants';

import { getEggPrice, getWavesPrice } from './utils/tokenPrice';
import { filesContent } from './utils/importFiles';
import { getMutantPreviewColorSubstrate } from './utils/colorSubstrate';
import mutantsService from '../../services/MutantsService';
import { formatCurrency, renderImage } from './getDuckPreviewImage';

export const getMutantPreviewImage = async (id: string, auctionId?: string): Promise<string | void | Buffer> => {
    const mutant = await mutantsService.getOneMutantDetails(id);
    const { mutantInfo, fullColor, genoType, color } = mutantsService.getMutantParametersFromGenotype(
        mutant.assetDetails.description,
    );
    const marketParams = await scanService.fetchDuckMarketPrice(
        mutant.farmingPower,
        mutant.canBreed,
        mutant.achievements.a && mutant.achievements.a.length > 0,
        mutant.name.split('-')[1],
    );
    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();
    const currentPrice = mutant.status.onSale ? mutant.auction.startPrice / 1e8 : marketParams.marketPrice / 1e8;
    const priceParams = {
        priceType: mutant.auction.auctionId ? 'SOLD FOR' : mutant.status.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * eggPrice),
        currencyName: mutant.auction.eggSell || !mutant.status.onSale ? 'EGG' : 'WAVES',
        showOnSale: mutant.status.onSale ? 'block' : 'none',
        showInitialPrice: mutant.status.onSale ? 'block' : 'none',
    };
    let auctionDetails;
    if (auctionId) {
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
            auctionDetails.eggSell || !mutant.status.onSale
                ? priceParams.price * eggPrice
                : priceParams.price * wavesPrice,
        );
    }

    const renderParams = {
        mutantUrl: `${IMAGES_SERVICE_URL}/api/images/MTNT-${genoType}-GG.svg`,
        name: mutantInfo.name,
        number: mutant.issueNumber,
        rarity: mutant.farmingPower.toFixed(0),
        ...priceParams,
        priceInUsd: formatCurrency(priceParams.priceInUsd),

        noAchievementsStatus: !mutant.achievements.a || mutant.achievements.a.length === 0 ? 'auto' : 'none',
        substrateSVG: getMutantPreviewColorSubstrate(color),
        breedStatusText: mutant.canBreed ? 'Breedable' : 'Sterile',
        breedColor: mutant.canBreed ? '3f976e' : 'ec2121',
        fullColor,
        rarityColor: mutant.farmingPower > 800 ? '7266ba' : mutant.farmingPower > 225 ? '4180FF' : '37bc9b',
    };

    let mutantPreviewBody = filesContent.mutantPreviewFile;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            renderParams[key] && key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        mutantPreviewBody = mutantPreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./mutant-preview-output.html', mutantPreviewBody, { encoding: 'utf8' });
    }

    return renderImage(mutantPreviewBody);
};
