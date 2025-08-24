import cn from 'classnames';
import { FC, useMemo } from 'react';
import { Navigate, generatePath, useMatch } from 'react-router-dom';

import { MUTANT_COLORS } from '$shared/constants/mutants';
import { AnimalType } from '$shared/types/animals';

import AnimalTags from '$/components/animal/AnimalTags';
import BackLink from '$/components/common/BackLink';
import Preloader from '$/components/common/Preloader';
import Title from '$/components/common/Title';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import { ROUTES } from '$/constants';
import { MutariumProvider } from '$/hooks/items/useMutariums';
import useMutantDetailsV2 from '$/hooks/mutant/useMutantDetailsV2';
import useMutantParams from '$/hooks/mutant/useMutantParams';
import { useRouteParams } from '$/hooks/react-router';
import { isAssetId } from '$/utils/assets';

import st from './MutantPage.module.scss';
import ImageCacheContext from './contexts/ImageCacheContext';
import TabFarming from './smarties/TabFarming';
import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
import CosmeticItems from '../AnimalPage/smarties/CosmeticItems';
import Achievements from '$/components/duck/Achievements';
import { useRecoilState } from 'recoil';
import { animalPageRefetchAtom } from '../AnimalPage/config';

interface Props {
    withoutHeader: boolean;
}

const MutantPage: FC<Props> = ({ withoutHeader }) => {
    const [cacheTs, setCacheTs] = useRecoilState(animalPageRefetchAtom);
    const { nftId } = useRouteParams();
    const { isLoading, data } = useMutantDetailsV2(nftId);
    const mutantData = useMutantParams(data, { cacheTs });
    console.log('mutantData', mutantData, data);
    const { color = '', animalDetails, genoType } = mutantData || {};
    const contextValue = useMemo(() => ({ resetImageCache: () => setCacheTs(Date.now()) }), [setCacheTs]);
    const isMainTab = useMatch(ROUTES.MUTANT_MAIN_TAB);
    const isSendTab = useMatch(ROUTES.MUTANT_SEND_TAB);
    const isFarmingTab = useMatch(ROUTES.MUTANT_FARMING_TAB);
    const isTradeTab = useMatch(ROUTES.MUTANT_TRADE_TAB);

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

    if (!data) {
        return null;
    }

    const tagsParams = {
        assetId: nftId,
        bgColor: mutantData?.bgColor,
        animalNumber: data.issueNumber,
        generationName: mutantData?.generationName,
        generationNumber: mutantData?.generationNumber,
        name: data.name,
        issueNumber: data.issueNumber,
        farmingPower: data.farmingPower || data.farmingParams.estimatedFarmingPower,
        stakedBefore: !!data.basePower,
        farmingColor: getFPColor(data.farmingPower),
        withoutGeneration: false,
        rarity: data.rarity,
        rarityColor: getRarityColor(data.rarity),
        description: data.name,
        isMutant: true,
    };

    if (data?.name.includes('DUCK')) {
        return (
            <Navigate
                to={generatePath(ROUTES.DUCK, {
                    nftId,
                    tab: 'main',
                })}
            />
        );
    }
    if (data?.name.includes('TRTL')) {
        return (
            <Navigate
                to={generatePath(ROUTES.TURTLE, {
                    nftId,
                    tab: 'main',
                })}
            />
        );
    }

    return (
        <ImageCacheContext.Provider value={contextValue}>
            <MutariumProvider>
                <div
                    className={cn(st.mutantPage, { [st.loading]: isLoading, [st.withoutHeader]: withoutHeader })}
                    style={{ backgroundColor: `#${MUTANT_COLORS[color]}` }}
                >
                    <div className={st.imageContainer}>
                        <BackLink className={st.backLink} />

                        <img
                            className={st.mutantImage}
                            src={animalDetails?.image}
                            alt={`mutant with genotype ${genoType}`}
                        />

                        <Title size="h2" className={st.title}>
                            {mutantData?.animalDetails.name}
                        </Title>
                        <div className={st.tagsContainer}>
                            <AnimalTags data={tagsParams} className={st.tags} tagClassName={st.tag} size="medium" />

                            <Achievements
                                animalType={AnimalType.MUTANTS}
                                items={data.achievements}
                                className={st.achievements}
                                itemClassName={st.achievement}
                            />
                        </div>
                        <CosmeticItems animalType={AnimalType.MUTANTS} animalDetails={data} />
                    </div>

                    <div className={st.content}>
                        {isMainTab && <TabMain />}
                        {isSendTab && <TabSend />}
                        {isFarmingTab && <TabFarming />}
                        {isTradeTab && <TabTrade />}
                        {!isMainTab && !isSendTab && !isFarmingTab && !isTradeTab && <TabMain />}
                    </div>
                </div>
            </MutariumProvider>
        </ImageCacheContext.Provider>
    );
};

export default MutantPage;
