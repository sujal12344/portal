import cn from 'classnames';
import { FC, useMemo, useState } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';

import { DUCK_COLORS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import BackLink from '$/components/common/BackLink';
import Preloader from '$/components/common/Preloader';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';
import DuckSoundPlayer from '$/components/duck/DuckSoundPlayer';
import DuckTags from '$/components/duck/DuckTags';
import { ROUTES } from '$/constants';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { PerchProvider } from '$/hooks/items/UsePerches';
import { VPerchProvider } from '$/hooks/items/useVPerches';
import { useRouteParams } from '$/hooks/react-router';
import { isAssetId } from '$/utils/assets';

import st from './DuckPage.module.scss';
import { duckPageRefetchAtom, getTagsParams } from './config';
import CosmeticItems from './smarties/CosmeticItems/CosmeticItems';
import TabDuckRent from './smarties/TabDuckRent';
import TabFarming from './smarties/TabFarming';
import TabHunt from './smarties/TabHunt';
import TabMain from './smarties/TabMain';
import TabMakeABid from './smarties/TabMakeABid';
import TabRebirth from './smarties/TabRebirth';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
import TabVeggFarming from './smarties/TabVeggFarming';
import TabWars from './smarties/TabWars';
import { useRecoilValue } from 'recoil';
import useAnimalParamsV2, { IUseAnimalParams } from '$/hooks/animals/useAnimalParamsV2';

interface Props {
    withoutHeader: boolean;
}

const DuckPage: FC<Props> = ({ withoutHeader }) => {
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const ts = useRecoilValue(duckPageRefetchAtom);
    console.log(ts);
    const { isLoading, data } = useDuckDetailsV2(nftId, ts);
    const { data: parameters } = useAnimalParamsV2(data as IUseAnimalParams, AnimalType.DUCKS, undefined, {
        cacheTs: ts,
    });
    const { color = '', animalDetails, animalDetails: { name: title = '' } = {}, genoType } = parameters || {};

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

    const availableVeggFarming = data?.rarity ?? 0 > 69;
    return (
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
                                src={animalDetails?.image}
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

                        <CosmeticItems duckDetails={data} />
                    </div>

                    <div className={st.content}>
                        <Switch>
                            <Route path={ROUTES.DUCK_MAIN_TAB} render={() => <TabMain data={data} />} />
                            <Route path={ROUTES.DUCK_HUNT_TAB} render={() => <TabHunt data={data} />} />
                            <Route path={ROUTES.DUCK_WARS_TAB} render={() => <TabWars owner={data.owner} />} />
                            <Route path={ROUTES.DUCK_SEND_TAB} render={() => <TabSend data={data} />} />
                            <Route path={ROUTES.DUCK_FARMING_TAB} render={() => <TabFarming owner={data.owner} />} />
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
    );
};

export default DuckPage;
