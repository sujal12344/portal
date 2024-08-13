import React from 'react';
import { Redirect } from 'react-router-dom';
import { generatePath } from 'react-router';

import { DUCK_GENERATION_NAMES } from '$shared/constants';
import { IArtefact } from '$shared/types';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import Preloader from '$/components/common/Preloader';
import Tag from '$/components/common/Tag';
import useArtefactUser from '$/hooks/items/useArtefactUser';

import Feed from './smarties/Feed';
import Image from '../components/Image';
import Header from '../components/Header';
import LevelBlock from '../components/LevelBlock';
import FeedingRules, { FeedingRule } from '../components/FeedingRules';
import TurnIntoDuck from './smarties/TurnIntoDuck';
import TurnIntoDuckFreeGene from './smarties/TurnIntoDuckFreeGene/TurnIntoDuckFreeGene';
import './BredDucklingPage.scss';
import TurnIntoDuckFixGene from './smarties/TurnIntoDuckFixGene/TurnIntoDuckFixGene';

const BredDucklingPage = (): JSX.Element => {
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { userAddress } = useAuth();
    const { data: duckling, isLoading } = useBabyDuckDetails(nftId);
    const {
        growth = 0,
        feedNeeded = 0,
        owner = '',
        picture = '',
        generation = '',
        grown = false,
        grownInto,
        blacklisted,
    } = duckling ?? {};
    const isOwner = owner === userAddress;
    const { data: items } = useArtefactUser(userAddress);

    const freeGeneItem = items === undefined ? ({} as IArtefact) : items.find((item) => item.type === 'ART-FREEGENE');
    const fixGeneItem = items === undefined ? ({} as IArtefact) : items.find((item) => item.type === 'ART-FIXGENE');
    if (isLoading) {
        return <Preloader />;
    }

    if (grown && grownInto) {
        return <Redirect to={generatePath(ROUTES.DUCK, { nftId: grownInto })} />;
    }

    return (
        <div className="bred-duckling">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-lg-7 text-center bred-duckling__left">
                        <Image
                            pictureUrl={picture}
                            blacklisted={blacklisted}
                            tags={
                                <Tag size="medium" theme="yellow">
                                    {DUCK_GENERATION_NAMES[generation]?.name}
                                </Tag>
                            }
                        />
                    </div>
                    <div className="col-lg-5 bred-duckling__right">
                        <Header nftId={nftId} />
                        <FeedingRules>
                            <FeedingRule i18nKey="duckling_page.blocks.feeding_rules.steps_bred.0" />
                            <FeedingRule i18nKey="duckling_page.blocks.feeding_rules.steps_bred.1" />
                        </FeedingRules>
                        <LevelBlock growth={growth} feedNeeded={feedNeeded} />
                        {isOwner && <Feed />}
                        {isOwner && growth >= feedNeeded && !blacklisted && <TurnIntoDuck />}
                        {freeGeneItem && isOwner && growth >= feedNeeded && !blacklisted && (
                            <TurnIntoDuckFreeGene item={freeGeneItem} />
                        )}
                        {fixGeneItem && isOwner && growth >= feedNeeded && !blacklisted && (
                            <TurnIntoDuckFixGene fixGeneItem={fixGeneItem} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BredDucklingPage;
