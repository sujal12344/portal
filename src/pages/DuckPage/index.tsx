import React, { FC, useMemo, useState } from 'react';
import { generatePath, Redirect, Route, Switch } from 'react-router-dom';
import cn from 'classnames';

import { DUCK_COLORS } from '$shared/constants';
import { isJackpot } from '$shared/domain/ducks';
import { AnimalType } from '$shared/types/animals';

import { PerchProvider } from '$/hooks/items/UsePerches';
import { ROUTES } from '$/constants';
import { useDuckParams } from '$/hooks/duck';
import { useRouteParams } from '$/hooks/react-router';
import Title from '$/components/common/Title';
import Preloader from '$/components/common/Preloader';
import DuckSoundPlayer from '$/components/duck/DuckSoundPlayer';
import DuckTags from '$/components/duck/DuckTags';
import Achievements from '$/components/duck/Achievements';
import BackLink from '$/components/common/BackLink';
import { isAssetId } from '$/utils/assets';
import { VPerchProvider } from '$/hooks/items/useVPerches';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

import ImageCacheContext from './contexts/ImageCacheContext';
import CosmeticItems from './smarties/CosmeticItems/CosmeticItems';
import TabMain from './smarties/TabMain';
import TabWars from './smarties/TabWars';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
import TabRebirth from './smarties/TabRebirth';
import TabMakeABid from './smarties/TabMakeABid';
import TabHunt from './smarties/TabHunt';
import { getTagsParams } from './config';
import st from './DuckPage.module.scss';
import TabDuckRent from './smarties/TabDuckRent';
import TabVeggFarming from './smarties/TabVeggFarming';
import TabFarming from './smarties/TabFarming';

interface Props {
    withoutHeader: boolean;
}

const DuckPage: FC<Props> = ({ withoutHeader }) => {
    const [cacheTs, setCacheTs] = useState(0);
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { isLoading, data } = useDuckDetailsV2(nftId);
    const parameters = useDuckParams(data, { cacheTs });
    const { color = '', duckDetails, duckDetails: { name: title = '' } = {}, genoType } = parameters || {};
    const contextValue = useMemo(() => ({ resetImageCache: () => setCacheTs(Date.now()) }), [setCacheTs]);
    if (!isAssetId(nftId)) {
        return (
            <Title size="h2" className={st.title}>
                {nftId} is not a duck id
            </Title>
        );
    }

    if (isLoading) {
        return <Preloader />;
    }

    if (!data || !parameters) {
        return null;
    }
    if (data?.name.includes('TRTL')) {
        return (
            <Redirect
                to={generatePath(ROUTES.TURTLE_MAIN_TAB, {
                    nftId,
                })}
            />
        );
    }
    const availableVeggFarming = data?.rarity ?? 0 > 69;
    return (
        <ImageCacheContext.Provider value={contextValue}>
            <PerchProvider>
                <VPerchProvider>
                    <div
                        className={cn(st.duckPage, { [st.loading]: isLoading, [st.withoutHeader]: withoutHeader })}
                        style={{ backgroundColor: `#${DUCK_COLORS[color]}` }}
                    >
                        <div className={st.imageContainer}>
                            <BackLink className={st.backLink} />

                            {genoType === 'WWWWWZOE' ? (
                                <video className={st.duckVideo} src="/static/duck/zoe.mp4" muted autoPlay loop />
                            ) : (
                                <img
                                    className={st.duckImage}
                                    src={duckDetails?.image}
                                    alt={`Duck with genotype ${genoType}`}
                                    {...(genoType === 'WWWWLUCK' && {
                                        style: { backgroundImage: 'url("/ducks/pokras-background.svg")' },
                                    })}
                                />
                            )}

                            {genoType === 'WWWWSXSR' && (
                                <DuckSoundPlayer large className={st.soundPlayer} audioSrc="/audio/duck_WWWWSXSR.mp3" />
                            )}

                            <Title size="h2" className={st.title}>
                                {title}
                            </Title>

                            <div className={st.tagsContainer}>
                                <DuckTags
                                    className={st.tags}
                                    tagClassName={st.tag}
                                    data={getTagsParams({ data, parameters })}
                                    size="medium"
                                />

                                <Achievements
                                    className={st.achievements}
                                    items={data.achievements}
                                    itemClassName={st.achievement}
                                    animalType={AnimalType.DUCKS}
                                />
                            </div>

                            {!isJackpot(data) && <CosmeticItems />}
                        </div>

                        <div className={st.content}>
                            <Switch>
                                <Route path={ROUTES.DUCK_MAIN_TAB} render={() => <TabMain data={data} />} />
                                <Route path={ROUTES.DUCK_HUNT_TAB} render={() => <TabHunt data={data} />} />
                                <Route path={ROUTES.DUCK_WARS_TAB} render={() => <TabWars owner={data.owner} />} />
                                <Route path={ROUTES.DUCK_SEND_TAB} render={() => <TabSend data={data} />} />
                                <Route
                                    path={ROUTES.DUCK_FARMING_TAB}
                                    render={() => <TabFarming owner={data.owner} />}
                                />
                                {!!availableVeggFarming && (
                                    <Route
                                        path={ROUTES.DUCK_VEGG_FARMING_TAB}
                                        render={() => <TabVeggFarming data={data} />}
                                    />
                                )}
                                <Route path={ROUTES.DUCK_TRADE_TAB} render={() => <TabTrade owner={data.owner} />} />
                                <Route path={ROUTES.DUCK_REBIRTH_TAB} render={() => <TabRebirth data={data} />} />
                                <Route path={ROUTES.DUCK_MAKE_A_BID_TAB} render={() => <TabMakeABid />} />
                                <Route path={ROUTES.DUCK_RENT_TAB} render={() => <TabDuckRent owner={data.owner} />} />
                                <Redirect from={ROUTES.DUCK_NO_TAB} to={ROUTES.DUCK_MAIN_TAB} />
                            </Switch>
                        </div>
                    </div>
                </VPerchProvider>
            </PerchProvider>
        </ImageCacheContext.Provider>
    );
};

export default DuckPage;
