import React, { FC, useMemo, useState } from 'react';
import { generatePath, Redirect, Route, Switch } from 'react-router-dom';
import cn from 'classnames';

import { TURTLE_COLORS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { useTurtleParams } from '$/hooks/turtle';
import { useRouteParams } from '$/hooks/react-router';
import Title from '$/components/common/Title';
import Preloader from '$/components/common/Preloader';
import TurtleTags from '$/components/turtle/TurtleTags';
import BackLink from '$/components/common/BackLink';
import { isAssetId } from '$/utils/assets';
import { SandProvider } from '$/hooks/items/UseSand';
import Achievements from '$/components/duck/Achievements';
import useTurtleDetailsV2 from '$/hooks/turtle/useTurtleDetailsV2';

import ImageCacheContext from './contexts/ImageCacheContext';
import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';
import TabFarming from './smarties/TabFarming';
import { getTagsParams } from './config';
import st from './TurtlePage.module.scss';
import TabMakeABid from '../DuckPage/smarties/TabMakeABid';
import TabTrade from './smarties/TabTrade';
import TabRebirth from './smarties/TabRebirth';

interface Props {
    withoutHeader: boolean;
}

const TurtlePage: FC<Props> = ({ withoutHeader }) => {
    const [cacheTs, setCacheTs] = useState(0);
    const { nftId } = useRouteParams(ROUTES.TURTLE);
    const { isLoading, data, data: { achievements } = {} } = useTurtleDetailsV2(nftId);
    const parameters = useTurtleParams(data, { cacheTs });
    const { color = '', animalDetails, animalDetails: { name: title = '' } = {}, genoType } = parameters || {};
    const contextValue = useMemo(() => ({ resetImageCache: () => setCacheTs(Date.now()) }), [setCacheTs]);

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
            <Redirect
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
                    </div>

                    <div className={st.content}>
                        <Switch>
                            <Route path={ROUTES.TURTLE_MAIN_TAB} component={TabMain} />
                            <Route path={ROUTES.TURTLE_SEND_TAB} component={TabSend} />
                            <Route path={ROUTES.TURTLE_MAKE_A_BID_TAB} component={TabMakeABid} />
                            <Route path={ROUTES.TURTLE_FARMING_TAB} component={TabFarming} />
                            <Route path={ROUTES.TURTLE_TRADE_TAB} component={TabTrade} />
                            <Route path={ROUTES.TURTLE_REBIRTH_TAB} component={TabRebirth} />
                            <Redirect from={ROUTES.TURTLE_NO_TAB} to={ROUTES.TURTLE_MAIN_TAB} />
                        </Switch>
                    </div>
                </div>
            </SandProvider>
        </ImageCacheContext.Provider>
    );
};

export default TurtlePage;
