import { generatePath } from 'react-router';
import { useNavigate, Navigate } from 'react-router-dom';

import { ANIMAL_GENERATION_NAMES } from '$shared/constants';

import Preloader from '$/components/common/Preloader';
import Tag from '$/components/common/Tag';
import { ROUTES } from '$/constants';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';

import FeedingRules, { FeedingRule } from '../components/FeedingRules';
import Header from '../components/Header';
import Image from '../components/Image';
import LevelBlock from '../components/LevelBlock';
import './BredDucklingPage.scss';
import Feed from './smarties/Feed';
import TurnIntoDuck from './smarties/TurnIntoDuck';
import TurnIntoDuckFixGene from './smarties/TurnIntoDuckFixGene/TurnIntoDuckFixGene';
import TurnIntoDuckFreeGene from './smarties/TurnIntoDuckFreeGene/TurnIntoDuckFreeGene';
import { IArtefactV2 } from '$shared/types/items';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';

const BredDucklingPage = (): JSX.Element => {
    const navigate = useNavigate();
    const { nftId } = useRouteParams();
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
    const { data: items } = useArtefactUserV2(userAddress);

    const freeGeneItem = items === undefined ? ({} as IArtefactV2) : items.find((item) => item.type === 'ART-FREEGENE');
    const fixGeneItem = items === undefined ? ({} as IArtefactV2) : items.find((item) => item.type === 'ART-FIXGENE');
    if (isLoading) {
        return <Preloader />;
    }

    if (grown) {
        navigate(generatePath(ROUTES.DUCK, { nftId: grownInto ?? null, tab: null }));
        return <Navigate to={generatePath(ROUTES.DUCK, { nftId: grownInto ?? null, tab: null })} />;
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
                                    {ANIMAL_GENERATION_NAMES[generation]?.name}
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
