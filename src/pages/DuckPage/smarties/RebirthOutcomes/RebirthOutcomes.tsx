import { useTranslation } from 'react-i18next';

import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useRouteParams } from '$/hooks/react-router';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';

import RebirthOutcome from '../../components/RebirthOutcome';
import RebirthOutcomeWrapper from '../../components/RebirthOutcomeWrapper';
import classes from './RebirthOutcomes.module.css';

const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const feedLimit20Img = artefactService.getItemImage('ART-FEED20');
const feedLimit25Img = artefactService.getItemImage('ART-FEED25');
const feedLimit50Img = artefactService.getItemImage('ART-FEED50');
const feedLimit100Img = artefactService.getItemImage('ART-FEED100');
const roboduckArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'ROBODUCK');
const snakeArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'SNAKE');
const katanaArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'KATANA');
const crownArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'CROWN');
const scepterArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'SCEPTER');
const imgPhoenix = staticsService.get('REBIRTH_OUTCOMES', 'PHOENIX');
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS');
const imgGeneArtefact = staticsService.get('REBIRTH_OUTCOMES', 'GENE_ARTEFACT');
const fireArmour = staticsService.get('REBIRTH_OUTCOMES', 'ART_FIRE_ARMOUR');
const imgMutariumD = artefactService.getItemImage('ART-MUTARIUM-D');
const imgMutariumG = artefactService.getItemImage('ART-MUTARIUM-G');
const fixGeneImg = artefactService.getItemImage('ART-FIXGENE');
const mirrorImg = artefactService.getItemImage('ART-MIRROR');
const canineCpnImg = artefactService.getItemImage('ART-CANCPN');
const imgGenesisTurtle = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');
const genesisEagleImg = '/img/assets/img/genesis_eagles.png';
const genesisCanineImg = '/img/assets/img/genesis_canines.png';

const builtbodyArtefactImg = staticsService.get('REBIRTH_OUTCOMES', 'BUILT_BODY');

const RebirthOutcomes = (): JSX.Element => {
    const { t } = useTranslation('AnimalPage');
    const { nftId } = useRouteParams();
    const { data: { rarity = 0 } = {} } = useDuckDetailsV2(nftId);

    const phoenixOptions = rarity < 50 ? 500 - (250 * (rarity - 1)) / 49 : 250 - (200 * (rarity - 50)) / 50;
    const phoenixChance = ((1 / phoenixOptions) * 100).toFixed(2) + '%';

    return (
        <div className={classes.items}>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('rebirth_tab.chances.phoenix')} img={imgPhoenix} chance={phoenixChance} />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('rebirth_tab.chances.gene_artefact')} img={imgGeneArtefact} chance="3%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.art_fire_armour')}
                    img={fireArmour}
                    chance={rarity >= 50 ? '3%' : '5%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_5')}
                    img={feedLimit5Img}
                    chance={rarity >= 50 ? '2%' : '3%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_10')}
                    img={feedLimit10Img}
                    chance={rarity >= 50 ? '4%' : '3%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_15')}
                    img={feedLimit15Img}
                    chance={rarity >= 50 ? '5%' : '3%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_20')}
                    img={feedLimit20Img}
                    chance={rarity >= 50 ? '4%' : '3%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_25')}
                    img={feedLimit25Img}
                    chance={rarity >= 50 ? '3%' : '2%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_50')}
                    img={feedLimit50Img}
                    chance={rarity >= 50 ? '3%' : '2%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.feed_100')}
                    img={feedLimit100Img}
                    chance={rarity >= 50 ? '2%' : '1%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('rebirth_tab.chances.genesis')} img={imgGenesis} chance="4%" />
            </RebirthOutcomeWrapper>
            {rarity < 50 && (
                <>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome title={t('rebirth_tab.chances.art_crown')} img={crownArtefactImg} chance="1%" />
                    </RebirthOutcomeWrapper>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome
                            title={t('rebirth_tab.chances.art_builtbody')}
                            img={builtbodyArtefactImg}
                            chance="6%"
                        />
                    </RebirthOutcomeWrapper>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome title={t('rebirth_tab.chances.art_snake')} img={snakeArtefactImg} chance="2%" />
                    </RebirthOutcomeWrapper>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome
                            title={t('rebirth_tab.chances.art_roboduck')}
                            img={roboduckArtefactImg}
                            chance="3%"
                        />
                    </RebirthOutcomeWrapper>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome
                            title={t('rebirth_tab.chances.art_katana')}
                            img={katanaArtefactImg}
                            chance="8%"
                        />
                    </RebirthOutcomeWrapper>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome
                            title={t('rebirth_tab.chances.art_scepter')}
                            img={scepterArtefactImg}
                            chance="3%"
                        />
                    </RebirthOutcomeWrapper>
                </>
            )}
            {rarity >= 50 && (
                <RebirthOutcomeWrapper>
                    <RebirthOutcome
                        title={t('rebirth_tab.chances.art_roboduck')}
                        img={roboduckArtefactImg}
                        chance="2%"
                    />
                </RebirthOutcomeWrapper>
            )}
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.art_mutarium_d')}
                    img={imgMutariumD}
                    chance={rarity >= 50 ? '12%' : '6%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.art_mutarium_g')}
                    img={imgMutariumG}
                    chance={rarity >= 50 ? '2%' : '1%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('rebirth_tab.chances.art_fixgene')} img={fixGeneImg} chance="3%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.art_mirror')}
                    img={mirrorImg}
                    chance={rarity >= 50 ? '2%' : '1%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.genesis_eagle')}
                    img={genesisEagleImg}
                    chance={rarity >= 50 ? '2%' : '1%'}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.art_caninecpn')}
                    img={canineCpnImg}
                    chance={rarity >= 50 ? '5%' : '2%'}
                />
            </RebirthOutcomeWrapper>
            {rarity >= 50 && (
                <>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome
                            title={t('rebirth_tab.chances.genesis_turtle')}
                            img={imgGenesisTurtle}
                            chance="2%"
                        />
                    </RebirthOutcomeWrapper>
                    <RebirthOutcomeWrapper>
                        <RebirthOutcome
                            title={t('rebirth_tab.chances.genesis_canine')}
                            img={genesisCanineImg}
                            chance="2%"
                        />
                    </RebirthOutcomeWrapper>
                </>
            )}
            <RebirthOutcomeWrapper row>
                <RebirthOutcome
                    title={t('rebirth_tab.chances.duckling', { level: 10 })}
                    img="ducks/ducklings/duckling-1.svg"
                    chance={rarity >= 50 ? '14%' : '15%'}
                />
                <RebirthOutcome
                    title={t('rebirth_tab.chances.duckling', { level: 20 })}
                    img="ducks/ducklings/duckling-2.svg"
                    chance="9%"
                />
                <RebirthOutcome
                    title={t('rebirth_tab.chances.duckling', { level: 40 })}
                    img="ducks/ducklings/duckling-3.svg"
                    chance="6%"
                />
                <RebirthOutcome
                    title={t('rebirth_tab.chances.duckling', { level: 60 })}
                    img="ducks/ducklings/duckling-3.svg"
                    chance={rarity >= 50 ? '6%' : '4%'}
                />
            </RebirthOutcomeWrapper>
        </div>
    );
};

export default RebirthOutcomes;
