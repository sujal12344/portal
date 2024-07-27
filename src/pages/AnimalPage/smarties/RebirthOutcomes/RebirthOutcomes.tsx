import React from 'react';
import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';

import RebirthOutcome from '../../components/RebirthOutcome';
import RebirthOutcomeWrapper from '../../components/RebirthOutcomeWrapper';
import classes from './RebirthOutcomes.module.css';

type OutcomeChances = {
    GENESIS?: string;
    PERCH?: string;
    GLASSES?: string;
    SUIT?: string;
    DUCKLING_2?: string;
    DUCKLING_10?: string;
    DUCKLING_20?: string;
};

const THANKSGIVING_OUTCOME: OutcomeChances = {
    GENESIS: '4%',
    PERCH: '40%',
    GLASSES: '10%',
    SUIT: '10%',
    DUCKLING_2: '17%',
    DUCKLING_10: '7%',
    DUCKLING_20: '2%',
};
const dockingA = artefactService.getStakingItemImage('dockings', 'A');
const dockingB = artefactService.getStakingItemImage('dockings', 'B');
const dockingC = artefactService.getStakingItemImage('dockings', 'C');
const dockingD = artefactService.getStakingItemImage('dockings', 'D');
const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const feedLimit20Img = artefactService.getItemImage('ART-FEED20');
const feedLimit25Img = artefactService.getItemImage('ART-FEED25');
const feedLimit50Img = artefactService.getItemImage('ART-FEED50');
const feedLimit100Img = artefactService.getItemImage('ART-FEED100');
const mutariumDImg = artefactService.getStakingItemImage('mutariums', 'D');
const mutariumGImg = artefactService.getStakingItemImage('mutariums', 'G');
const freeGene = artefactService.getItemImage('ART-FREEGENE');
const fixGene = artefactService.getItemImage('ART-FIXGENE');
const potion = artefactService.getItemImage('ART-POTION');
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS');
const imgGenesisTurtle = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');

const RebirthOutcomes = ({ animal }: { animal: AnimalType }): JSX.Element => {
    const { t } = useTranslation();
    const translationType = animal.toLowerCase();
    const isThanksgivingEventEnabled = useFeatureFlag('THANKSGIVING_EVENT_ENABLED');

    const NEW_OUTCOMES: OutcomeChances = isThanksgivingEventEnabled ? THANKSGIVING_OUTCOME : {};

    return (
        <div className={classes.items}>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.docking_a`)}
                    img={dockingA}
                    chance="10%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.docking_b`)}
                    img={dockingB}
                    chance="10%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.docking_c`)}
                    img={dockingC}
                    chance="10%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.docking_d`)}
                    img={dockingD}
                    chance="10%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.genesis_duck`)}
                    img={imgGenesis}
                    chance="5%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.genesis_turtle`)}
                    img={imgGenesisTurtle}
                    chance="5%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.art_free_gene`)}
                    img={freeGene}
                    chance="2%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.art_fix_gene`)}
                    img={fixGene}
                    chance="2%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_5')} img={feedLimit5Img} chance="10%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_10')} img={feedLimit10Img} chance="7%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_15')} img={feedLimit15Img} chance="3%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_20')} img={feedLimit20Img} chance="3%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_25')} img={feedLimit25Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_50')} img={feedLimit50Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_100')} img={feedLimit100Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.duckling`, { level: 20 })}
                    img="ducks/ducklings/duckling-2.svg"
                    chance="4%"
                    newChance={NEW_OUTCOMES.GENESIS}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.duckling`, { level: 40 })}
                    img="ducks/ducklings/duckling-3.svg"
                    chance="5%"
                    newChance={NEW_OUTCOMES.GENESIS}
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t(`${translationType}_page.rebirth_tab.chances.art_potion`)}
                    img={potion}
                    chance="2%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_mutarium_d')}
                    img={mutariumDImg}
                    chance="3%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_mutarium_g')}
                    img={mutariumGImg}
                    chance="3%"
                />
            </RebirthOutcomeWrapper>
        </div>
    );
};

export default RebirthOutcomes;
