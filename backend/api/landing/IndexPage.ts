import fs from 'fs';
import path from 'path';
import express from 'express';

import { escapeHtml } from '../common';
import ducksService from '../../services/DucksService';
import turtlesService from '../../services/TurtlesService';
import artefactService from '../../services/ArtefactService';
import mutantsService from '../../services/MutantsService';

const indexPath = path.resolve(__dirname, '../build/index.html');
const indexFileContent = fs.readFileSync(indexPath, { encoding: 'utf8' });

const getDomain = () =>
    process.env.NODE_ENV === 'development' ? 'https://staging.wavesducks.com' : 'https://wavesducks.com';
const sendIndex = async (req, res) => {
    const defaultPageParams = {
        title: 'Waves Ducks',
        description: 'Build your own Ducks Empire based on NFTs',
        preview_image: `${getDomain()}/img/preview.png`,
        cacheId: req.query.cacheId,
    };

    let sentResponse = false;

    const sendFile = (pageParams) => {
        if (sentResponse) return;
        const renderParams = pageParams || defaultPageParams;
        let indexPageBody = indexFileContent;
        Object.keys(renderParams).forEach((key) => {
            const regExp = new RegExp(`{{${key}}}`, 'igm');
            const newValue = renderParams[key] || '';
            const escapedValue = key === 'preview_image' ? newValue : escapeHtml(newValue);
            indexPageBody = indexPageBody.replace(regExp, escapedValue);
        });
        sentResponse = true;
        res.send(indexPageBody);
    };

    try {
        if (req.query.r) {
            res.cookie('referer', req.query.r, { overwrite: true });
        }
        if (req && req.path) {
            const pathParts = req.path.split('/');
            const pageUrl = pathParts[1];
            const parameter = pathParts.length > 2 ? pathParts[2] : null;
            let _pageParams = defaultPageParams;
            switch (pageUrl) {
                case 'portfolio': {
                    if (!parameter) return sendFile(defaultPageParams);
                    _pageParams = {
                        ..._pageParams,
                        title: `Portfolio of ${parameter} – Waves Ducks`,
                        description: `The Duck Empire of ${parameter} as WavesDucks.com.`,
                        // preview_image: `${getDomain()}/img/waves-duck-hunters.png`
                        preview_image: `${getDomain()}/api/v1/preview/portfolio/${parameter}.png`,
                    };
                    break;
                }
                case 'duck': {
                    const cacheIdString = defaultPageParams.cacheId ? `&cacheId=${defaultPageParams.cacheId}` : '';
                    const auctionIdString = req.query.auctionId ? `&auctionId=${req.query.auctionId}` : '';

                    setTimeout(() => {
                        if (!sentResponse) {
                            defaultPageParams.preview_image = `${getDomain()}/api/v1/preview/duck/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`;
                            sendFile(defaultPageParams);
                        }
                    }, 7000);

                    const duck = await ducksService.getOneDuckDetailsV2(parameter);
                    const { generationName, fullColorName, duckDetails } = ducksService.getDuckParametersFromGenotype(
                        duck.name,
                    );

                    _pageParams = {
                        title: `${duckDetails.name} (${generationName} on ${fullColorName}) with ${duck.rarity.toFixed(
                            0,
                        )}% rarity – Waves Ducks`,
                        description: `${duckDetails.name} duck with rarity ${duck.rarity.toFixed(0)}% – Waves Ducks`,
                        cacheId: defaultPageParams.cacheId,
                        preview_image: `${getDomain()}/api/v1/preview/duck/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`,
                    };
                    break;
                }
                case 'spencerx': {
                    _pageParams = {
                        ..._pageParams,
                        title: `SpencerX – Waves Ducks`,
                        description: `SpencerX introduces a series of personalized NFT ducks with 100% rarity`,
                        preview_image: `${getDomain()}/img/spencerx/sharing.png`,
                    };
                    break;
                }
                case 'pokraslampas': {
                    _pageParams = {
                        ..._pageParams,
                        title: `Pokras Lampas – Waves Ducks`,
                        description: `Pokras Lampas introduces a series of personalized NFT ducks with 100% rarity`,
                        preview_image: `${getDomain()}/img/pokras/sharing.png`,
                    };
                    break;
                }
                case 'yan': {
                    _pageParams = {
                        ..._pageParams,
                        title: `Petr Yan – Waves Ducks`,
                        description: `Petr Yan introduces a personalized NFT duck with 100% rarity`,
                        preview_image: `${getDomain()}/img/yan/sharing.png`,
                    };
                    break;
                }
                case 'hunt': {
                    _pageParams = {
                        ..._pageParams,
                        title: `Waves Ducks Hunt`,
                        description: `Hunt for rewards hidden all around you in augmented reality`,
                        preview_image: `${getDomain()}/img/hunt/sharing.png`,
                    };
                    break;
                }
                case 'reward': {
                    _pageParams = {
                        ..._pageParams,
                        title: `Waves Ducks Hunt`,
                        description: `Hunt for rewards hidden all around you in augmented reality`,
                        preview_image: `${getDomain()}/api/v1/preview/reward/${parameter}.png?t=${Date.now()}`,
                    };
                    break;
                }
                case 'turtle': {
                    const cacheIdString = defaultPageParams.cacheId ? `&cacheId=${defaultPageParams.cacheId}` : '';
                    const auctionIdString = req.query.auctionId ? `&auctionId=${req.query.auctionId}` : '';

                    setTimeout(() => {
                        if (!sentResponse) {
                            defaultPageParams.preview_image = `${getDomain()}/api/v1/preview/turtle/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`;
                            sendFile(defaultPageParams);
                        }
                    }, 7000);

                    const turtle = await turtlesService.getOneAnimalDetails(parameter);
                    const { generationName, animalDetails } = turtlesService.getAnimalParametersFromGenotype(
                        turtle.name,
                    );

                    _pageParams = {
                        title: `${animalDetails.name} (${generationName} with ${turtle.farmingPower.toFixed(
                            0,
                        )} farm power – Waves Ducks`,
                        description: `${animalDetails.name} turtle with farm power ${turtle.farmingPower.toFixed(
                            0,
                        )} – Waves Ducks`,
                        cacheId: defaultPageParams.cacheId,
                        preview_image: `${getDomain()}/api/v1/preview/turtle/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`,
                    };
                    break;
                }
                case 'item': {
                    const cacheIdString = defaultPageParams.cacheId ? `&cacheId=${defaultPageParams.cacheId}` : '';
                    const auctionIdString = req.query.auctionId ? `&auctionId=${req.query.auctionId}` : '';
                    setTimeout(() => {
                        if (!sentResponse) {
                            defaultPageParams.preview_image = `${getDomain()}/api/v1/preview/item/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`;
                            sendFile(defaultPageParams);
                        }
                    }, 7000);
                    const item = await artefactService.getArtefactDetails(parameter);
                    _pageParams = {
                        title: `${item.type}`,
                        description: `${item.description}`,
                        cacheId: defaultPageParams.cacheId,
                        preview_image: `${getDomain()}/api/v1/preview/item/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`,
                    };
                    break;
                }
                case 'mutant': {
                    const cacheIdString = defaultPageParams.cacheId ? `&cacheId=${defaultPageParams.cacheId}` : '';
                    const auctionIdString = req.query.auctionId ? `&auctionId=${req.query.auctionId}` : '';
                    setTimeout(() => {
                        if (!sentResponse) {
                            defaultPageParams.preview_image = `${getDomain()}/api/v1/preview/mutant/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`;
                            sendFile(defaultPageParams);
                        }
                    }, 7000);
                    const mutant = await mutantsService.getOneMutantDetails(parameter);
                    _pageParams = {
                        title: `${mutant.assetDetails.description}`,
                        description: `${mutant.name} mutant with farm power ${mutant.farmingPower.toFixed(
                            0,
                        )} – Waves Ducks`,
                        cacheId: defaultPageParams.cacheId,
                        preview_image: `${getDomain()}/api/v1/preview/mutant/${parameter}.png?t=${Date.now()}${cacheIdString}${auctionIdString}`,
                    };
                    break;
                }
                default:
                    return sendFile(defaultPageParams);
            }
            return sendFile(_pageParams);
        }
        return sendFile(defaultPageParams);
    } catch (e) {
        return sendFile(defaultPageParams);
    }
};

const IndexRoutes = express.Router();

IndexRoutes.get('/d/:name', (req, res, next) => {
    const DUCKS_WITH_UNIQUE_LINKS = {
        nacho: '4yXrnQkcEy1Cth9bK1dfCXtJAPt758mdXyRsxmrb3wbo',
    };
    const { name } = req.params;
    if (DUCKS_WITH_UNIQUE_LINKS.hasOwnProperty(name)) {
        res.redirect(`/ducks/${DUCKS_WITH_UNIQUE_LINKS[name]}`);
    } else {
        next();
    }
});

IndexRoutes.get('*', sendIndex);

export default IndexRoutes;
