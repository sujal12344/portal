import { isDevEnv } from '$shared/utils';
import fs from 'fs';
import imageToBase64 from 'image-to-base64';
import auctionService from '../../services/AuctionService';
import scanService from '../../services/ScanService';
import { escapeHtml } from '../common';

import { IMAGES_SERVICE_URL } from '../../constants';

import mutantsService from '../../services/MutantsService';
import { formatCurrency, renderImage } from './getDuckPreviewImage';
import { getMutantPreviewColorSubstrate } from './utils/colorSubstrate';
import { engLanguageFile, filesContent } from './utils/importFiles';
import { getEggPrice, getWavesPrice } from './utils/tokenPrice';
import { getMutantFPColor, getRarityColor } from './utils/tagColors';
import { ACHIEVEMENT_TYPES } from '$shared/constants';
import path from 'path';

const achievementsBody = {};

const imagesPromises = [];
for (const filename of Object.keys(ACHIEVEMENT_TYPES)) {
    console.log(path.resolve(`../build/ducks/achievements/${filename}.png`));
    imagesPromises.push(
        imageToBase64(path.resolve(`../build/ducks/achievements/${filename}.png`)).then(
            (img) => (achievementsBody[filename] = img),
        ),
    );
}

export const getMutantPreviewImage = async (id: string, auctionId?: string): Promise<string | void | Buffer> => {
    const mutant = await mutantsService.getOneAnimalDetailsV2(id, true);
    const auctionDetails = await auctionService.fetchLastAuctionDetails(mutant.assetId);
    const { animalDetails, fullColor } = mutantsService.getAnimalParameters(
        mutant.name,
        mutant.assetId,
        mutant.connections,
        mutant.locks,
    );
    const marketParams = await scanService.fetchDuckMarketPrice(
        mutant.farmingPower,
        false,
        mutant.achievements && mutant.achievements.length > 0,
        mutant.name.split('-')[1],
    );

    const wavesPrice = await getWavesPrice();
    const currentPrice = mutant.onSale ? auctionDetails.startPrice / 1e8 : marketParams.marketPrice / 1e8;
    const priceParams = {
        priceType: auctionDetails.auctionId ? 'SOLD FOR' : mutant.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * wavesPrice),
        currencyName: 'WAVES',
        showOnSale: mutant.onSale ? 'block' : 'none',
        showInitialPrice: mutant.onSale ? 'block' : 'none',
    };

    if (auctionId || auctionDetails.auctionId) {
        priceParams.price = auctionDetails.startPrice / 1e8;
        priceParams.currencyName = 'WAVES';
        if (auctionDetails.finalPrice) {
            priceParams.priceType = 'SOLD FOR';
            priceParams.showInitialPrice = 'none';
            priceParams.price = auctionDetails.finalPrice / 1e8;
        } else {
            priceParams.priceType = 'START PRICE';
            priceParams.showInitialPrice = 'block';
        }
        priceParams.priceInUsd = Math.round(priceParams.price * wavesPrice);
    }

    let achievementsBlock = '';

    mutant.achievements.forEach((achievementKey) => {
        const achievementName =
            engLanguageFile.achievement[achievementKey]?.toUpperCase().replace(`{{ANIMALTYPE}}`, 'DUCK') || '';
        const achievementImg = achievementsBody[achievementKey] || '';

        achievementsBlock += `
                <div class="content-group__content">
                    <img src="data:image/png;base64, ${achievementImg}" />
                    <span>${escapeHtml(achievementName)}</span>
                </div>
            `;
    });

    const renderParams = {
        mutantUrl: animalDetails.image,
        name: animalDetails.name,
        number: mutant.issueNumber,
        rarity: mutant.rarity,
        ...priceParams,
        farmingPower: mutant?.farmingPower || mutant?.farmingParams?.estimatedFarmingPower,
        fpColor: getMutantFPColor(mutant?.farmingPower || mutant?.farmingParams?.estimatedFarmingPower),
        priceInUsd: formatCurrency(priceParams.priceInUsd),
        achievementsStatus: mutant.achievements.length > 0 ? 'auto' : 'none',
        noAchievementsStatus: !mutant.achievements || mutant.achievements.length === 0 ? 'auto' : 'none',
        fullColor,
        rarityColor: getRarityColor(mutant.rarity),
        achievementsBlock,
    };

    let mutantPreviewBody = filesContent.mutantPreviewFile;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            key === 'achievementsBlock' || key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        mutantPreviewBody = mutantPreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./mutant-preview-output.html', mutantPreviewBody, { encoding: 'utf8' });
    }

    return renderImage(mutantPreviewBody);
};
