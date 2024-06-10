import React from 'react';
import { useTranslation } from 'react-i18next';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
import perchImg from '$/assets/svg/perch.svg';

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
const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const feedLimit20Img = artefactService.getItemImage('ART-FEED20');
const feedLimit25Img = artefactService.getItemImage('ART-FEED25');
const feedLimit50Img = artefactService.getItemImage('ART-FEED50');
const feedLimit100Img = artefactService.getItemImage('ART-FEED100');
const mutariumDImg = artefactService.getItemImage('ART-MUTARIUM-D');
const mutariumGImg = artefactService.getItemImage('ART-MUTARIUM-G');
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS');
const fireTailImg = staticsService.get('REBIRTH_OUTCOMES', 'ART_FIRE_TAIL');
const fireShieldImg = staticsService.get('REBIRTH_OUTCOMES', 'ART_FIRE_SHIELD');
const imgGeneArtefact = staticsService.get('REBIRTH_OUTCOMES', 'GENE_ARTEFACT');
const beachSImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_S');
const beachDImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_D');
const beachRImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_R');
const beachGImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_G');
const genesisTurtleImg = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');

const RebirthOutcomes = (): JSX.Element => {
    const { t } = useTranslation();
    // comment
    const isThanksgivingEventEnabled = useFeatureFlag('THANKSGIVING_EVENT_ENABLED');

    const NEW_OUTCOMES: OutcomeChances = isThanksgivingEventEnabled ? THANKSGIVING_OUTCOME : {};

    return (
        <div className={classes.items}>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_fire_shield')}
                    img={fireShieldImg}
                    chance="4%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_fire_tail')}
                    img={fireTailImg}
                    chance="4%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.gene_artefact')}
                    img={imgGeneArtefact}
                    chance="2%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.beach_d')}
                    img={beachDImg}
                    chance="5% each (Total: 20%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.beach_r')}
                    img={beachRImg}
                    chance="5% each (Total: 20%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.beach_g')}
                    img={beachGImg}
                    chance="5% each (Total: 20%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.beach_s')}
                    img={beachSImg}
                    chance="5% each (Total: 20%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_5')} img={feedLimit5Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_10')} img={feedLimit10Img} chance="20%" />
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
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_50')} img={feedLimit50Img} chance="2%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_100')} img={feedLimit100Img} chance="8%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.perch')}
                    img={perchImg}
                    chance="2% each (Total: 8%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('turtlepage.rebirth_tab.chances.genesis')} img={imgGenesis} chance="6%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.turtle_genesis')}
                    img={genesisTurtleImg}
                    chance="6%"
                    newChance={NEW_OUTCOMES.GENESIS}
                />
            </RebirthOutcomeWrapper>

            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_mutarium_d')}
                    img={mutariumDImg}
                    chance="4%"
                />
            </RebirthOutcomeWrapper>

            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_mutarium_g')}
                    img={mutariumGImg}
                    chance="8%"
                />
            </RebirthOutcomeWrapper>
        </div>
    );
};

export default RebirthOutcomes;
