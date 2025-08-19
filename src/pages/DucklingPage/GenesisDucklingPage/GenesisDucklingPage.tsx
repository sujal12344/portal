import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';
import { Navigate } from 'react-router-dom';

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
import useFeedLimit from './hooks';
import Feed from './smarties/Feed';
import TurnIntoDuck from './smarties/TurnIntoDuck';

import './GenesisDucklingPage.scss';
import { useEffect, useState } from 'react';
import { sleep } from '$shared/utils';

const GenesisDucklingPage = (): JSX.Element => {
    const { nftId } = useRouteParams();
    const { userAddress } = useAuth();

    const { maxToFeed, refetch: refetchFeedLimit } = useFeedLimit();

    const refreshMaxToFeed = async () => {
        await sleep(5000);
        const { data } = await refetchFeedLimit();
        const calc = data?.maxToFeed ? data.maxToFeed / 1e8 : 0;
        setMaxToFeedState(calc);
    };
    const [maxToFeedState, setMaxToFeedState] = useState(maxToFeed);
    useEffect(() => {
        setMaxToFeedState(maxToFeed);
    }, [maxToFeed]);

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
        return <Navigate to={ROUTES.HATCH_DUCK} />;
    }

    if (grown && grownInto) {
        return <Navigate to={generatePath(ROUTES.DUCK, { nftId: grownInto, tab: '' })} />;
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
                                    <Trans i18nKey="tags.genesis" ns="DucklingPage" />
                                </Tag>
                            }
                        />
                    </div>
                    <div className="col-lg-5 genesis-duckling__right">
                        <Header nftId={nftId} />
                        <FeedingRules>
                            <FeedingRule i18nKey="blocks.feeding_rules.steps_spice.0" />
                            <FeedingRule i18nKey="blocks.feeding_rules.steps_spice.1" />
                            <FeedingRule i18nKey="blocks.feeding_rules.steps_spice.2" />
                        </FeedingRules>
                        <LevelBlock growth={growth} feedNeeded={feedNeeded} />
                        {isOwner && (
                            <FeedLimitBlock
                                maxToFeed={maxToFeedState}
                                growth={growth}
                                feedNeeded={feedNeeded}
                                onFeedUsed={refreshMaxToFeed}
                            />
                        )}
                        {isOwner && <Feed maxToFeedState={maxToFeedState} onFeedUsed={refreshMaxToFeed} />}
                        <Probabilities />
                        {isOwner && growth >= feedNeeded && !blacklisted && <TurnIntoDuck />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GenesisDucklingPage;
