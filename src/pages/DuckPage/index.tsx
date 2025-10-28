import cn from 'classnames';
import { FC, useEffect, useRef } from 'react';
import { useMatch } from 'react-router-dom';

import { DUCK_COLORS } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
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
import { useRecoilState } from 'recoil';
import useAnimalParamsV2, { IUseAnimalParams } from '$/hooks/animals/useAnimalParamsV2';

interface Props {
    withoutHeader: boolean;
}

const DuckPage: FC<Props> = ({ withoutHeader }) => {
    const { nftId } = useRouteParams();
    const [ts, setTs] = useRecoilState(duckPageRefetchAtom);
    const { isLoading, data } = useDuckDetailsV2(nftId, ts);

    const VEGG_FARMING_DAPP = getAddress('VEGG_FARMING_DAPP');
    const isOnVeggFarming = data?.locks?.some((lock) => lock.dApp === VEGG_FARMING_DAPP);

    const initialCacheTs = useRef<number | undefined>(undefined);
    useEffect(() => {
        if (isOnVeggFarming && !initialCacheTs.current && !ts) {
            initialCacheTs.current = Date.now();
        }
    }, [isOnVeggFarming, ts]);

    useEffect(() => {
        initialCacheTs.current = undefined;
    }, [nftId]);

    const effectiveCacheTs = ts || initialCacheTs.current;

    const { data: parameters } = useAnimalParamsV2(data as IUseAnimalParams, AnimalType.DUCKS, {
        cacheTs: effectiveCacheTs,
    });
    const { color = '', animalDetails, animalDetails: { name: title = '' } = {}, genoType } = parameters || {};
    const isMainTab = useMatch(ROUTES.DUCK_MAIN_TAB);
    const isHuntTab = useMatch(ROUTES.DUCK_HUNT_TAB);
    const isSendTab = useMatch(ROUTES.DUCK_SEND_TAB);
    const isFarmingTab = useMatch(ROUTES.DUCK_FARMING_TAB);
    const isVeggFarmingTab = useMatch(ROUTES.DUCK_VEGG_FARMING_TAB);
    const isTradeTab = useMatch(ROUTES.DUCK_TRADE_TAB);
    const isRebirthTab = useMatch(ROUTES.DUCK_REBIRTH_TAB);
    const isMakeABidTab = useMatch(ROUTES.DUCK_MAKE_A_BID_TAB);
    const isRentTab = useMatch(ROUTES.DUCK_RENT_TAB);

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
                            <>
                                <img
                                    className={st.duckImage}
                                    src={animalDetails?.image}
                                    alt={`Duck with genotype ${genoType}`}
                                    {...(genoType === 'WWWWLUCK' && {
                                        style: { backgroundImage: 'url("/ducks/pokras-background.svg")' },
                                    })}
                                />
                            </>
                        )}

                        {genoType === 'WWWWSXSR' ||
                            (genoType === 'WWWWZEUS' && (
                                <DuckSoundPlayer large className={st.soundPlayer} audioSrc={`/audio/${genoType}.mp3`} />
                            ))}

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
                        {isMainTab && <TabMain data={data} />}
                        {isHuntTab && <TabHunt data={data} />}
                        {isSendTab && <TabSend data={data} />}
                        {isFarmingTab && <TabFarming data={data} />}
                        {!!availableVeggFarming && isVeggFarmingTab && <TabVeggFarming data={data} />}
                        {isTradeTab && <TabTrade data={data} />}
                        {isRebirthTab && <TabRebirth data={data} />}
                        {isMakeABidTab && <TabMakeABid animal={AnimalType.DUCKS} setTs={setTs} />}
                        {isRentTab && <TabDuckRent owner={data.owner} />}
                        {!isMainTab &&
                            !isHuntTab &&
                            !isSendTab &&
                            !isFarmingTab &&
                            !isVeggFarmingTab &&
                            !isTradeTab &&
                            !isRebirthTab &&
                            !isMakeABidTab &&
                            !isRentTab && <TabMain data={data} />}
                    </div>
                </div>
            </VPerchProvider>
        </PerchProvider>
    );
};

export default DuckPage;
