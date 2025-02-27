import fs from 'fs';
import imageToBase64 from 'image-to-base64';
import path from 'path';

import { ACHIEVEMENT_TYPES } from '$shared/constants';
import { isDevEnv } from '$shared/utils';

import auctionService from '../../services/AuctionService';
import scanService from '../../services/ScanService';
import { escapeHtml } from '../common';

import { IMAGES_SERVICE_URL } from '../../constants';

import { log } from 'console';
import turtlesService from '../../services/TurtlesService';
import { formatCurrency, renderImage } from './getDuckPreviewImage';
import { getDuckPreviewColorSubstrate } from './utils/colorSubstrate';
import { engLanguageFile, filesContent } from './utils/importFiles';
import { getEggPrice, getWavesPrice } from './utils/tokenPrice';

const achievementsBody = {};
const imagesPromises = [];

const __dirname = path.resolve();

for (const filename of Object.keys(ACHIEVEMENT_TYPES)) {
    const projectRoot = path.resolve(__dirname, '../');
    const filePath = path.join(projectRoot, 'build/ducks/achievements', `${filename}.png`);

    imagesPromises.push(imageToBase64(filePath).then((img) => (achievementsBody[filename] = img)));
}

export const getTurtlePreviewImage = async (id: string, auctionId?: string): Promise<string | void | Buffer> => {
    await Promise.all(imagesPromises);
    const turtle = await turtlesService.getOneAnimalDetails(id);
    const { animalDetails, fullColor, genoType, color } = turtlesService.getAnimalParametersFromGenotype(turtle.name);
    const marketParams = await scanService.fetchDuckMarketPrice(
        turtle.farmingPower,
        turtle.canBreed,
        turtle.achievements.a && turtle.achievements.a.length > 0,
        turtle.name.split('-')[1],
    );
    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();
    const currentPrice = turtle.onSale ? turtle.startPrice / 1e8 : marketParams.marketPrice / 1e8;
    const priceParams = {
        priceType: auctionId ? 'SOLD FOR' : turtle.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * eggPrice),
        currencyName: turtle.eggSell || !turtle.onSale ? 'EGG' : 'WAVES',
        showOnSale: turtle.onSale ? 'block' : 'none',
        showInitialPrice: turtle.onSale ? 'block' : 'none',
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
            auctionDetails.eggSell || !turtle.onSale ? priceParams.price * eggPrice : priceParams.price * wavesPrice,
        );
    }
    const achievementParams = {};
    for (let k = 0; k < 3; k++) {
        achievementParams[`achievement${k}Status`] =
            turtle.achievements.a && turtle.achievements.a.length > k ? 'auto' : 'none';
        achievementParams[`achievement${k}ImageSVG`] =
            turtle.achievements.a && turtle.achievements.a.length > k ? achievementsBody[turtle.achievements.a[k]] : '';
        achievementParams[`achievement${k}Name`] =
            turtle.achievements.a && turtle.achievements.a.length > k
                ? engLanguageFile.achievement[turtle.achievements.a[k]].toUpperCase()
                : '';
    }
    log(genoType);
    const renderParams = {
        turtleUrl: `${IMAGES_SERVICE_URL}/api/images/TRTL-${genoType}-GG.svg`,
        name: animalDetails.name,
        number: turtle.achievements.n,
        rarity: turtle.farmingPower.toFixed(0),
        ...priceParams,
        priceInUsd: formatCurrency(priceParams.priceInUsd),
        achievementsStatus: turtle.achievements.a && turtle.achievements.a.length > 0 ? 'auto' : 'none',
        noAchievementsStatus: !turtle.achievements.a || turtle.achievements.a.length === 0 ? 'auto' : 'none',
        substrateSVG: getDuckPreviewColorSubstrate(color),
        breedStatusText: turtle.canBreed ? 'Breedable' : 'Sterile',
        breedColor: turtle.canBreed ? '3f976e' : 'ec2121',
        fullColor,
        rarityColor: turtle.farmingPower > 800 ? '7266ba' : turtle.farmingPower > 225 ? '4180FF' : '37bc9b',
        ...achievementParams,
    };

    let turtlePreviewBody = filesContent.turtleWithAchievements;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            renderParams[key] && key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        turtlePreviewBody = turtlePreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./turtle-preview-output.html', turtlePreviewBody, { encoding: 'utf8' });
    }

    return renderImage(turtlePreviewBody);
};
