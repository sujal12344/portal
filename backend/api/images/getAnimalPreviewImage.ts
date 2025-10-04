import { isDevEnv } from '$shared/utils';
import fs from 'fs';
import imageToBase64 from 'image-to-base64';
import auctionService from '../../services/AuctionService';
import scanService from '../../services/ScanService';
import { escapeHtml } from '../common';

import { IMAGES_SERVICE_URL } from '../../constants';

import { formatCurrency, renderImage } from './getDuckPreviewImage';
import { getMutantPreviewColorSubstrate } from './utils/colorSubstrate';
import { engLanguageFile, filesContent } from './utils/importFiles';
import { getEggPrice, getWavesPrice } from './utils/tokenPrice';
import { getFPColor, getMutantFPColor, getRarityColor } from './utils/tagColors';
import { ACHIEVEMENT_TYPES } from '$shared/constants';
import path from 'path';
import { AnimalType, IAnimalDetailsLocked, IAnimalDetailsV2 } from '$shared/types/animals';
import caninesService from '../../services/CaninesService';
import eaglesService from '../../services/EaglesService';
import felinesService from '../../services/FelinesService';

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

export const getAnimalPreviewImage = async (
    id: string,
    animalType: AnimalType,
    auctionId?: string,
): Promise<string | void | Buffer> => {
    let animalService;
    switch (animalType) {
        case AnimalType.CANINES:
            animalService = caninesService;
            break;
        case AnimalType.FELINES:
            animalService = felinesService;
            break;
        case AnimalType.EAGLES:
            animalService = eaglesService;
            break;
    }
    const animal = (await animalService.getOneAnimalDetailsV2(id, true)) as IAnimalDetailsLocked;
    const { genoType, animalDetails, fullColor } = animalService.getAnimalParameters(
        animal.name,
        animal.assetId,
        animal.connections,
        animal.locks,
    );

    const auctionData = await auctionService.getOneAnimalAuctions(id);

    const marketParams = await scanService.fetchDuckMarketPrice(
        animal.farmingPower,
        animal.canBreed,
        animal.achievements && animal.achievements.length > 0,
        animal.name.split('-')[1],
    );

    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();
    const currentPrice = animal.onSale ? auctionData.startPrice / 1e8 : marketParams.marketPrice / 1e8;
    const priceParams = {
        priceType: auctionData.auctionId ? 'SOLD FOR' : animal.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * eggPrice),
        currencyName: 'WAVES',
        showOnSale: animal.onSale ? 'block' : 'none',
        showInitialPrice: animal.onSale ? 'block' : 'none',
    };

    if (auctionId || auctionData.auctionId) {
        priceParams.price = auctionData.startPrice / 1e8;
        priceParams.currencyName = 'WAVES';
        if (auctionData.finalPrice) {
            priceParams.priceType = 'SOLD FOR';
            priceParams.showInitialPrice = 'none';
            priceParams.price = auctionData.finalPrice / 1e8;
        } else {
            priceParams.priceType = 'START PRICE';
            priceParams.showInitialPrice = 'block';
        }
        priceParams.priceInUsd = Math.round(priceParams.price * wavesPrice);
    }

    let achievementsBlock = '';

    animal.achievements.forEach((achievementKey) => {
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
        animalUrl: animalDetails.image,
        name: animalDetails.name,
        number: animal.issueNumber,
        rarity: animal.rarity,
        ...priceParams,
        farmingPower: animal.farmingPower || animal?.farmingParams?.estimatedFarmingPower,
        fpColor: getFPColor(animal.farmingPower || animal?.farmingParams?.estimatedFarmingPower),
        priceInUsd: formatCurrency(priceParams.priceInUsd),
        achievementsStatus: animal.achievements.length > 0 ? 'auto' : 'none',
        noAchievementsStatus: !animal.achievements || animal.achievements.length === 0 ? 'auto' : 'none',
        breedStatusText: animal.canBreed ? 'Breedable' : 'Sterile',
        breedColor: animal.canBreed ? '#3f976e' : '#ec2121',
        fullColor,
        rarityColor: getRarityColor(animal.rarity),
        achievementsBlock,
    };

    let animalPreviewBody = filesContent.animalPreviewFile;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            key === 'achievementsBlock' || key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        animalPreviewBody = animalPreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./animal-preview-output.html', animalPreviewBody, { encoding: 'utf8' });
    }

    return renderImage(animalPreviewBody);
};
