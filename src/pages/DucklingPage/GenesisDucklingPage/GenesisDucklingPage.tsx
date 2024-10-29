import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';
import { Redirect } from 'react-router-dom';

import Preloader from '$/components/common/Preloader';
import Tag from '$/components/common/Tag';
import { ROUTES } from '$/constants';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';

import FeedLimitBlock from '../components/FeedLimitBlock';
import FeedingRules, { FeedingRule } from '../components/FeedingRules';
import Header from '../components/Header';
import Image from '../components/Image';
import LevelBlock from '../components/LevelBlock';
import Probabilities from '../components/Probabilities';
import { useFeedLimit } from './hooks';
import Feed from './smarties/Feed';
import TurnIntoDuck from './smarties/TurnIntoDuck';

import './GenesisDucklingPage.scss';

const GenesisDucklingPage = (): JSX.Element => {
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { userAddress } = useAuth();

    const maxToFeed = useFeedLimit();
    const { data: duckling, isLoading } = useBabyDuckDetails(nftId);
    const {
        growth = 0,
        feedNeeded = 0,
        owner = '',
        picture = '',
        grown = false,
        grownInto,
        blacklisted,
    } = duckling ?? {};
    const isOwner = owner === userAddress;

    if (isLoading) {
        return <Preloader />;
    }

    if (grown && !grownInto) {
        return <Redirect to={ROUTES.HATCH_DUCK} />;
    }

    if (grown && grownInto) {
        return <Redirect to={generatePath(ROUTES.DUCK, { nftId: grownInto })} />;
    }

    return (
        <div className="genesis-duckling">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-lg-7 text-center genesis-duckling__left">
                        <Image
                            pictureUrl={picture}
                            blacklisted={blacklisted}
                            tags={
                                <Tag size="medium" theme="yellow">
                                    <Trans i18nKey="duckling_page.tags.genesis" />
                                </Tag>
                            }
                        />
                    </div>
                    <div className="col-lg-5 genesis-duckling__right">
                        <Header nftId={nftId} />
                        <FeedingRules>
                            <FeedingRule i18nKey="duckling_page.blocks.feeding_rules.steps_spice.0" />
                            <FeedingRule i18nKey="duckling_page.blocks.feeding_rules.steps_spice.1" />
                            <FeedingRule i18nKey="duckling_page.blocks.feeding_rules.steps_spice.2" />
                        </FeedingRules>
                        <LevelBlock growth={growth} feedNeeded={feedNeeded} />
                        {isOwner && <FeedLimitBlock maxToFeed={maxToFeed} growth={growth} feedNeeded={feedNeeded} />}
                        {isOwner && <Feed />}
                        <Probabilities />
                        {isOwner && growth >= feedNeeded && !blacklisted && <TurnIntoDuck />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GenesisDucklingPage;
