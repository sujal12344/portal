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
import { getFPColor } from './utils/tagColors';

const achievementsBody = {};
const imagesPromises = [];

const __dirname = path.resolve();

for (const filename of Object.keys(ACHIEVEMENT_TYPES)) {
    console.log(path.resolve(__dirname, `../build/ducks/achievements/${filename}.png`));
    imagesPromises.push(
        imageToBase64(path.resolve(__dirname, `../build/ducks/achievements/${filename}.png`)).then(
            (img) => (achievementsBody[filename] = img),
        ),
    );
}

export const getTurtlePreviewImage = async (id: string, auctionId?: string): Promise<string | void | Buffer> => {
    await Promise.all(imagesPromises);
    const turtle = await turtlesService.getOneAnimalDetailsV2(id);
    const { animalDetails, fullColor, genoType, color } = turtlesService.getAnimalParameters(
        turtle.name,
        turtle.assetId,
        turtle.connections,
        turtle.locks,
    );
    const auctionData = await auctionService.getOneAnimalAuctions(id);
    const marketParams = await scanService.fetchDuckMarketPrice(
        turtle.basePower,
        turtle.canBreed,
        turtle.achievements.length > 0,
        turtle.name.split('-')[1],
    );
    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();
    const currentPrice = auctionData.startPrice / 1e8 || marketParams.marketPrice / 1e8;

    const priceParams = {
        priceType: auctionId ? 'SOLD FOR' : turtle.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * eggPrice),
        currencyName: auctionData.currency,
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

    let achievementsBlock = '';

    turtle.achievements.forEach((achievementKey) => {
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
        turtleUrl: animalDetails.image,
        name: animalDetails.name,
        number: turtle.issueNumber,
        ...priceParams,
        priceInUsd: formatCurrency(priceParams.priceInUsd),
        achievementsStatus: turtle.achievements && turtle.achievements.length > 0 ? 'auto' : 'none',
        noAchievementsStatus: !turtle.achievements || turtle.achievements.length === 0 ? 'auto' : 'none',
        substrateSVG: getDuckPreviewColorSubstrate(color),
        breedStatusText: turtle.canBreed ? 'Breedable' : 'Sterile',
        breedColor: turtle.canBreed ? '#3f976e' : '#ec2121',
        fpColor: getFPColor(turtle.farmingPower || turtle.basePower),
        power: turtle.farmingPower || turtle.basePower,
        fullColor,
        achievementsBlock,
    };

    let turtlePreviewBody = filesContent.turtleWithAchievements;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            key === 'achievementsBlock' || key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        turtlePreviewBody = turtlePreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./turtle-preview-output.html', turtlePreviewBody, { encoding: 'utf8' });
    }

    return renderImage(turtlePreviewBody);
};
