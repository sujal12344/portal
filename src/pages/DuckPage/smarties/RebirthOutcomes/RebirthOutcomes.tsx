import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useRouteParams } from '$/hooks/react-router';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
import { fixFloat } from '$/utils/formatNumber';

import RebirthOutcome from '../../components/RebirthOutcome';
import RebirthOutcomeWrapper from '../../components/RebirthOutcomeWrapper';
import classes from './RebirthOutcomes.module.css';

const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const feedLimit20Img = artefactService.getItemImage('ART-FEED20');
const feedLimit25Img = artefactService.getItemImage('ART-FEED25');
const feedLimit50Img = artefactService.getItemImage('ART-FEED50');
const eastArmour = artefactService.getItemImage('ART-EAST_HELMET');
const feedLimit100Img = artefactService.getItemImage('ART-FEED100');
const snakeArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'SNAKE');
const roboduckArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'ROBODUCK');
const crownArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'CROWN');
const katanaArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'KATANA');
const scepterArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'SCEPTER');
const imgPhoenix = staticsService.get('REBIRTH_OUTCOMES', 'PHOENIX');
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS');
const imgGeneArtefact = staticsService.get('REBIRTH_OUTCOMES', 'GENE_ARTEFACT');
const imgGlasses = staticsService.get('REBIRTH_OUTCOMES', 'GLASSES');
const fireArmour = staticsService.get('REBIRTH_OUTCOMES', 'ART_FIRE_ARMOUR');
const imgMutariumD = artefactService.getItemImage('ART-MUTARIUM-D');
const imgMutariumG = artefactService.getItemImage('ART-MUTARIUM-G');

const builtbodyArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'BUILT_BODY');

const calculateBasedOnRarity = ({ rarity, min, max }: { rarity: number; min: number; max: number }) =>
    fixFloat(min + (Math.round(rarity) / 100) * (max - min), { maxDecimals: 4 });

const RebirthOutcomes = (): JSX.Element => {
    const { t } = useTranslation();
    const { nftId } = useRouteParams();
    const { data: { rarity = 0 } = {} } = useDuckDetailsV2(nftId);
    const rarityBasedChance = useMemo(() => `${calculateBasedOnRarity({ rarity, min: 0.1, max: 0.2 })}%`, [rarity]);
    const MUTARIUM_D_OUTCOMES_BY_RARITY = rarity > 50 ? `${(11 + 5 + 6).toString()}%` : '6%';
    return (
        <div className={classes.items}>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.phoenix')} img={imgPhoenix} chance="0.1%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.gene_artefact')}
                    img={imgGeneArtefact}
                    chance="0.9%"
                />
            </RebirthOutcomeWrapper>
            {/* <RebirthOutcomeWrapper> COMMMENTED JUST UNTIL THE END OF EASTER EVENT
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.glasses')} img={imgGlasses} chance="11.6%" />
            </RebirthOutcomeWrapper> */}
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_east_helmet')}
                    img={eastArmour}
                    chance="5%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.glasses')} img={imgGlasses} chance="6.6%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_fire_armour')}
                    img={fireArmour}
                    chance="6%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_5')} img={feedLimit5Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_10')} img={feedLimit10Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_15')} img={feedLimit15Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_20')} img={feedLimit20Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_25')} img={feedLimit25Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_50')} img={feedLimit50Img} chance="1%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.feed_100')}
                    img={feedLimit100Img}
                    chance="0.4%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_crown')}
                    img={crownArtefactImg}
                    chance="1%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.genesis')} img={imgGenesis} chance="4%" />
            </RebirthOutcomeWrapper>
            {rarity < 50 && (
                <RebirthOutcomeWrapper>
                    <RebirthOutcome
                        title={t('duckpage.rebirth_tab.chances.art_builtbody')}
                        img={builtbodyArtefactImg}
                        chance="11%"
                    />
                </RebirthOutcomeWrapper>
            )}
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_snake')}
                    img={snakeArtefactImg}
                    chance="2%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_roboduck')}
                    img={roboduckArtefactImg}
                    chance="3%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_katana')}
                    img={katanaArtefactImg}
                    chance="9%"
                />
            </RebirthOutcomeWrapper>
            {rarity < 50 && (
                <RebirthOutcomeWrapper>
                    <RebirthOutcome
                        title={t('duckpage.rebirth_tab.chances.art_scepter')}
                        img={scepterArtefactImg}
                        chance="5%"
                    />
                </RebirthOutcomeWrapper>
            )}
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_mutarium_d')}
                    img={imgMutariumD}
                    chance={MUTARIUM_D_OUTCOMES_BY_RARITY}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_mutarium_g')}
                    img={imgMutariumG}
                    chance="1%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper row>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.duckling', { level: 10 })}
                    img="ducks/ducklings/duckling-1.svg"
                    chance="17%"
                />
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.duckling', { level: 20 })}
                    img="ducks/ducklings/duckling-2.svg"
                    chance="7%"
                />
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.duckling', { level: 40 })}
                    img="ducks/ducklings/duckling-3.svg"
                    chance="4%"
                />
            </RebirthOutcomeWrapper>
        </div>
    );
};

export default RebirthOutcomes;
