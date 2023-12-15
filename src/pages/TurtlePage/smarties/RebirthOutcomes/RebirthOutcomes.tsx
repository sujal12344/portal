import React from 'react';
import { useTranslation } from 'react-i18next';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
import perchImg from '$/assets/svg/perch.svg';
import ducksService from '$/services/api/ducks';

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

const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit100Img = artefactService.getItemImage('ART-FEED100');
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS');
const fireTailImg = staticsService.get('REBIRTH_OUTCOMES', 'ART_FIRE_TAIL');
const fireShieldImg = staticsService.get('REBIRTH_OUTCOMES', 'ART_FIRE_SHIELD');
const imgGeneArtefact = staticsService.get('REBIRTH_OUTCOMES', 'GENE_ARTEFACT');
// const beachSImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_S');
const beachDImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_D');
// const beachRImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_R');
const beachGImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_G');
const genesisTurtleImg = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');
const imgSlege = artefactService.getItemImage('ART-SLEDGE');

const RebirthOutcomes = (): JSX.Element => {
    const { t } = useTranslation();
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
                    title={t('turtlepage.rebirth_tab.chances.xmas_turtle_23')}
                    img={ducksService.getDuckImage('TRTL-WWWWXMAS-JU')}
                    chance="30%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.art_sledge')} img={imgSlege} chance="3%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_item_dupli')}
                    img={artefactService.getItemImage('ART-ITEM_DUPLI')}
                    chance="1%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_xmas_stble')}
                    img={artefactService.getItemImage('ART-XMAS_STBLE')}
                    chance="1%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_snowball')}
                    img={artefactService.getItemImage('ART-SNOWBALL')}
                    chance="5%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.art_cracker')}
                    img={artefactService.getItemImage('ART-CRACKER')}
                    chance="1%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('duckpage.rebirth_tab.chances.art_gngr_bread')}
                    img={artefactService.getItemImage('ART-GNGR_BREAD')}
                    chance="5%"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.beach_d')}
                    img={beachDImg}
                    chance="7% each (Total: 14%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.beach_g')}
                    img={beachGImg}
                    chance="7% each (Total: 14%)"
                />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_10')} img={feedLimit10Img} chance="20%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome title={t('duckpage.rebirth_tab.chances.feed_100')} img={feedLimit100Img} chance="8%" />
            </RebirthOutcomeWrapper>
            <RebirthOutcomeWrapper>
                <RebirthOutcome
                    title={t('turtlepage.rebirth_tab.chances.perch')}
                    img={perchImg}
                    chance="5.5% each (Total: 22%)"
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
        </div>
    );
};

export default RebirthOutcomes;
