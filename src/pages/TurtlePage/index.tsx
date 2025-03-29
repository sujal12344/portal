import cn from 'classnames';
import { FC, useMemo, useState } from 'react';
import { Navigate, generatePath, useMatch } from 'react-router-dom';

import { TURTLE_COLORS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import BackLink from '$/components/common/BackLink';
import Preloader from '$/components/common/Preloader';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';
import TurtleTags from '$/components/turtle/TurtleTags';
import { ROUTES } from '$/constants';
import { SandProvider } from '$/hooks/items/UseSand';
import { useRouteParams } from '$/hooks/react-router';
import { useTurtleParams } from '$/hooks/turtle';
import useTurtleDetailsV2 from '$/hooks/turtle/useTurtleDetailsV2';
import { isAssetId } from '$/utils/assets';

import TabMakeABid from '../DuckPage/smarties/TabMakeABid';
import st from './TurtlePage.module.scss';
import { getTagsParams } from './config';
import ImageCacheContext from './contexts/ImageCacheContext';
import TabFarming from './smarties/TabFarming';
import TabMain from './smarties/TabMain';
import TabRebirth from './smarties/TabRebirth';
import CosmeticItems from '../AnimalPage/smarties/CosmeticItems';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';

interface Props {
    withoutHeader: boolean;
}

const TurtlePage: FC<Props> = ({ withoutHeader }) => {
    const [cacheTs, setCacheTs] = useState(0);
    const { nftId } = useRouteParams();
    const { isLoading, data, data: { achievements } = {} } = useTurtleDetailsV2(nftId);
    const parameters = useTurtleParams(data, { cacheTs });
    const { color = '', animalDetails, animalDetails: { name: title = '' } = {}, genoType } = parameters || {};
    const contextValue = useMemo(() => ({ resetImageCache: () => setCacheTs(Date.now()) }), [setCacheTs]);
    const isMainTab = useMatch(ROUTES.TURTLE_MAIN_TAB);
    const isSendTab = useMatch(ROUTES.TURTLE_SEND_TAB);
    const isMakeABidTab = useMatch(ROUTES.TURTLE_MAKE_A_BID_TAB);
    const isFarmingTab = useMatch(ROUTES.TURTLE_FARMING_TAB);
    const isTradeTab = useMatch(ROUTES.TURTLE_TRADE_TAB);
    const isRebirthTab = useMatch(ROUTES.TURTLE_REBIRTH_TAB);

    if (!isAssetId(nftId)) {
        return (
            <Title size="h2" className={st.title}>
                {nftId} is not a turtle id
            </Title>
        );
    }

    if (isLoading) {
        return <Preloader />;
    }

    if (!data || !parameters) {
        return null;
    }

    if (data?.name.includes('DUCK')) {
        return (
            <Navigate
                to={generatePath(ROUTES.DUCK_MAIN_TAB, {
                    nftId,
                })}
            />
        );
    }

    return (
        <ImageCacheContext.Provider value={contextValue}>
            <SandProvider>
                <div
                    className={cn(st.turtlePage, { [st.loading]: isLoading, [st.withoutHeader]: withoutHeader })}
                    style={{ backgroundColor: `#${TURTLE_COLORS[color]}` }}
                >
                    <div className={st.imageContainer}>
                        <BackLink className={st.backLink} />

                        <img
                            className={st.turtleImage}
                            src={animalDetails?.image}
                            alt={`Turtle with genotype ${genoType}`}
                        />

                        <Title size="h2" className={st.title}>
                            {title}
                        </Title>

                        <div className={st.tagsContainer}>
                            <TurtleTags
                                className={st.tags}
                                tagClassName={st.tag}
                                data={getTagsParams({ data, parameters })}
                                size="medium"
                            />
                            <Achievements
                                className={st.achievements}
                                items={achievements}
                                itemClassName={st.achievement}
                                animalType={AnimalType.TURTLES}
                            />
                        </div>

                        <CosmeticItems animalType={AnimalType.TURTLES} animalDetails={data} />
                    </div>

                    <div className={st.content}>
                        {isMainTab && <TabMain />}
                        {isSendTab && <TabSend />}
                        {isFarmingTab && <TabFarming />}
                        {isTradeTab && <TabTrade />}
                        {isRebirthTab && <TabRebirth />}
                        {/* this change is just a workaround to fix the tsc, this page should be erased in the TLK-673 */}
                        {isMakeABidTab && <TabMakeABid animal={AnimalType.TURTLES} setTs={() => {}} />}
                        {!isMainTab &&
                            !isSendTab &&
                            !isFarmingTab &&
                            !isTradeTab &&
                            !isRebirthTab &&
                            !isMakeABidTab && <TabMain />}
                    </div>
                </div>
            </SandProvider>
        </ImageCacheContext.Provider>
    );
};

export default TurtlePage;
