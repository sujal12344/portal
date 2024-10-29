import fs from 'fs';
import imageToBase64 from 'image-to-base64';
import path from 'path';
import puppeteer from 'puppeteer';

import { ACHIEVEMENT_TYPES, DUCK_COLORS } from '$shared/constants';
import { getProperty, isDevEnv } from '$shared/utils';

import { toEggs } from '$shared/domain/amounts';
import { RewardTypesEnum, TRewardPreview } from '$shared/types/hunt';
import { IMAGES_SERVICE_URL } from '../../constants';
import artefactService from '../../services/ArtefactService';
import auctionService from '../../services/AuctionService';
import ducksHuntService from '../../services/DuckHuntService';
import ducksService from '../../services/DucksService';
import helperService from '../../services/HelperService';
import scanService from '../../services/ScanService';
import { escapeHtml } from '../common';
import { getDuckPreviewColorSubstrate } from './utils/colorSubstrate';
import { engLanguageFile, filesContent } from './utils/importFiles';
import { getEggPrice, getWavesPrice } from './utils/tokenPrice';

const __dirname = path.resolve();

const achievementsBody = {};

export const formatCurrency = (number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(number);

const imagesPromises = [];
for (const filename of Object.keys(ACHIEVEMENT_TYPES)) {
    imagesPromises.push(
        imageToBase64(path.resolve(__dirname, `../build/ducks/achievements/${filename}.png`)).then(
            (img) => (achievementsBody[filename] = img),
        ),
    );
}

const puppeteerOptions =
    //process.env.NODE_ENV !== 'development'
    //  ? {
    { args: ['--no-sandbox', '--disable-setuid-sandbox'] };
//  }
//: {};

export const renderImage = async (html = '', width = 1600, height = 836) => {
    const browser = await puppeteer.launch(puppeteerOptions);
    const page = await browser.newPage();
    await page.setViewport({
        width,
        height,
    });
    await page.setContent(html);
    const content = await page.$('body');
    const imageBuffer = await content.screenshot({ omitBackground: true });
    await page.close();
    await browser.close();
    return imageBuffer;
};

function getFarmPreviewBody(length) {
    if (length === 0) {
        return filesContent.farmZeroDuck;
    }
    if (length === 1) {
        return filesContent.farmOneDuck;
    }
    if (length === 2) {
        return filesContent.farmTwoDucks;
    }
    if (length === 3) {
        return filesContent.farmThreeDucks;
    }
    if (length === 4 || length === 5) {
        return filesContent.farmFourDucks;
    }
    if (length >= 6) {
        return filesContent.farmSixDucks;
    }
}

const getItemReward = (reward: TRewardPreview) => {
    const { meta } = reward;
    const titleKey = artefactService.getItemTitle(meta.name);
    const descriptionKey = artefactService.getItemDescription(meta.name);

    return {
        title: getProperty(engLanguageFile, titleKey, meta.name),
        subtitle: getProperty(engLanguageFile, descriptionKey, ''),
        cover: artefactService.getItemImage(meta.name),
        imgSize: 400,
        margin: '0px',
    };
};

const getSpiceReward = (reward: TRewardPreview) => ({
    title: `${(toEggs(reward.amount as integer) * reward.multiplier).toFixed(3)} $SPICE`,
    subtitle: '',
    imgSize: 250,
    cover: 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgdmlld0JveD0iMCAwIDg4IDExNiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICAgIDxwYXRoIGQ9Ik0tMi4yODg4MmUtMDUgMzUuMjM3N0MtMi4yODg4MmUtMDUgOS4zODY2NyAxOS40NzU0IDAuMDAwMzIwNDM1IDQzLjQ5OTYgMC4wMDAzMjA0MzVDNjcuNTIzOCAwLjAwMDMyMDQzNSA4Ni45OTkzIDkuMzg2NjcgODYuOTk5MyAzNS4yMzc3Qzg2Ljk5OTMgNjEuMDg4NyA2Ny41MjM4IDExNS43IDQzLjQ5OTYgMTE1LjdDMTkuNDc1NCAxMTUuNyAtMi4yODg4MmUtMDUgNjEuMDg4NyAtMi4yODg4MmUtMDUgMzUuMjM3N1oiIGZpbGw9IiNGRkQzNDYiLz4KICAgIDxwYXRoIGQ9Ik0zMS43NTAzIDc5Ljk5MTFDMzEuNzUwMyA3Mi4yMzU4IDM3LjU5MjkgNjkuNDE5OSA0NC44MDAyIDY5LjQxOTlDNTIuMDA3NSA2OS40MTk5IDU3Ljg1MDEgNzIuMjM1OCA1Ny44NTAxIDc5Ljk5MTFDNTcuODUwMSA4Ny43NDY0IDUyLjAwNzUgMTA0LjEzIDQ0LjgwMDIgMTA0LjEzQzM3LjU5MjkgMTA0LjEzIDMxLjc1MDMgODcuNzQ2NCAzMS43NTAzIDc5Ljk5MTFaIiBmaWxsPSIjRjE4QTBFIi8+Cjwvc3ZnPgo=',
    margin: '40px',
});

const getDuckReward = (reward: TRewardPreview) => {
    const { meta } = reward;
    const {
        duckDetails: { image, name },
    } = ducksService.getDuckParametersFromGenotype(meta.name);

    return {
        title: name,
        subtitle: '',
        cover: image,
        imgSize: 250,
        margin: '0px',
    };
};

export const getRewardPreviewImage = async (id: string): Promise<string | void | Buffer> => {
    let rewardPreviewBody = filesContent.huntReward;

    const reward = await ducksHuntService.getEggReward(id);

    let renderParams = {
        title: '',
        subtitle: '',
        cover: '',
        imgSize: 250,
        margin: '0px',
    };

    switch (reward?.type) {
        case RewardTypesEnum.ITEM:
            renderParams = getItemReward(reward);
            break;
        case RewardTypesEnum.SPICE:
            renderParams = getSpiceReward(reward);
            break;
        case RewardTypesEnum.DUCK:
            renderParams = getDuckReward(reward);
    }

    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            renderParams[key] && key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        rewardPreviewBody = rewardPreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./reward-preview-output.html', rewardPreviewBody, { encoding: 'utf8' });
    }

    return renderImage(rewardPreviewBody);
};

export const getDuckPreviewImage = async (id: string, auctionId?: string): Promise<string | void | Buffer> => {
    await Promise.all(imagesPromises);
    const duck = await ducksService.getOneDuckDetails(id);
    const { duckDetails, fullColor, genoType, color } = ducksService.getDuckParametersFromGenotype(duck.name);
    const marketParams = await scanService.fetchDuckMarketPrice(
        duck.rarity,
        duck.canBreed,
        duck.achievements.a && duck.achievements.a.length > 0,
        duck.name.split('-')[1],
    );
    const eggPrice = await getEggPrice();
    const wavesPrice = await getWavesPrice();

    const currentPrice = duck.onSale ? duck.startPrice / 1e8 : marketParams.marketPrice / 1e8;
    const priceParams = {
        priceType: auctionId ? 'SOLD FOR' : duck.onSale ? 'START PRICE' : 'MARKET PRICE',
        price: currentPrice,
        priceInUsd: Math.round(currentPrice * eggPrice),
        currencyName: duck.eggSell || !duck.onSale ? 'EGG' : 'WAVES',
        showOnSale: duck.onSale ? 'block' : 'none',
        showInitialPrice: duck.onSale ? 'block' : 'none',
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
            auctionDetails.eggSell || !duck.onSale ? priceParams.price * eggPrice : priceParams.price * wavesPrice,
        );
    }

    const achievementParams = {};
    for (let k = 0; k < 3; k++) {
        achievementParams[`achievement${k}Status`] =
            duck.achievements.a && duck.achievements.a.length > k ? 'auto' : 'none';
        achievementParams[`achievement${k}ImageSVG`] =
            duck.achievements.a && duck.achievements.a.length > k ? achievementsBody[duck.achievements.a[k]] : '';
        achievementParams[`achievement${k}Name`] =
            duck.achievements.a && duck.achievements.a.length > k
                ? engLanguageFile.achievement[duck.achievements.a[k]].toUpperCase()
                : '';
    }
    const druck = helperService.assetIdAsFloat(id) > 0.5 ? '1' : '2';

    const renderParams = {
        duckUrl: `${IMAGES_SERVICE_URL}/api/images/DUCK-${genoType}-GG.svg?druck=${druck}`,
        name: duckDetails.name,
        number: duck.achievements.n,
        rarity: duck.rarity.toFixed(0),
        ...priceParams,
        priceInUsd: formatCurrency(priceParams.priceInUsd),
        achievementsStatus: duck.achievements.a && duck.achievements.a.length > 0 ? 'auto' : 'none',
        noAchievementsStatus: !duck.achievements.a || duck.achievements.a.length === 0 ? 'auto' : 'none',
        substrateSVG: getDuckPreviewColorSubstrate(color),
        breedStatusText: duck.canBreed ? 'Breedable' : 'Sterile',
        breedColor: duck.canBreed ? '3f976e' : 'ec2121',
        fullColor,
        eggProduction: duck.eggProduction,
        rarityColor: duck.rarity === 100 ? '7266ba' : duck.rarity > 50 ? '4180FF' : '37bc9b',
        ...achievementParams,
    };
    let duckPreviewBody = filesContent.duckWithAchievements;
    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            renderParams[key] && key.indexOf('SVG') !== -1
                ? renderParams[key]
                : escapeHtml(renderParams[key]?.toString() ?? '');
        duckPreviewBody = duckPreviewBody.replace(regExp, escapedValue);
    });

    if (isDevEnv()) {
        fs.writeFileSync('./preview-output.html', duckPreviewBody, { encoding: 'utf8' });
    }

    return renderImage(duckPreviewBody);
};

function getDuckProperty(duck) {
    const { duckDetails, color } = ducksService.getDuckParametersFromGenotype(duck.name);

    return {
        color: `#${DUCK_COLORS[color]}`,
        img: duckDetails.image,
    };
}

export const getFarmPreviewImage = async (address) => {
    const ducks = await ducksService.getReadyDucks(address, {
        getOnSale: true,
        getCanBreedStatus: true,
        getFarmingRewards: true,
    });
    const duckPrices = await scanService.getDucksMarketPrice(ducks);
    const wavesPrice = await getWavesPrice();
    const totalPriceInWaves = duckPrices.reduce(
        (accumulator, duckMarketPrice) => accumulator + duckMarketPrice.marketPrice,
        0,
    );
    const farmCapitalization = (totalPriceInWaves / 100000000) * wavesPrice;
    const eggToClaim = ducks.reduce((accumulator, duck) => {
        const toClaim = typeof duck.toClaim === 'string' ? parseFloat(duck.toClaim) : (duck.toClaim ?? 0);
        return duck.onFarming ? parseFloat(`${accumulator}`) + toClaim : parseFloat(`${accumulator}`);
    }, 0);

    const eggProduction = ducks.reduce(
        (accumulator, duck) =>
            duck.onFarming
                ? parseFloat(`${accumulator}`) + parseFloat(duck.eggProduction)
                : parseFloat(`${accumulator}`),
        0,
    );

    const renderParams = {
        farmCapitalization: new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
        }).format(Number(farmCapitalization.toFixed(0))),
        duckNumber: ducks.length,
        eggToClaim: eggToClaim.toFixed(2),
        eggProduction: eggProduction.toFixed(2),

        duck1img: '',
        duck1color: '',
        duck2img: '',
        duck2color: '',
        duck3img: '',
        duck3color: '',
        duck4img: '',
        duck4color: '',
        duck5img: '',
        duck5color: '',
        duck6img: '',
        duck6color: '',
        duck7img: '',
        duck7color: '',
        duck8img: '',
        duck8color: '',
        duck9img: '',
        duck9color: '',
    };

    for (let i = 0; i < ducks.length; i++) {
        const duckData = getDuckProperty(ducks[i]);
        renderParams[`duck${i + 1}img`] = duckData.img;
        renderParams[`duck${i + 1}color`] = duckData.color;
    }

    let farmPreviewBody = getFarmPreviewBody(ducks.length);

    Object.keys(renderParams).forEach((key) => {
        const regExp = new RegExp(`{{${key}}}`, 'igm');
        const escapedValue =
            renderParams[key] && key === 'duckSVG' ? renderParams[key] : escapeHtml(renderParams[key].toString());
        farmPreviewBody = farmPreviewBody.replace(regExp, escapedValue);
    });

    return renderImage(farmPreviewBody);
};
