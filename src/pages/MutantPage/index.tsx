import cn from 'classnames';
import { FC, useMemo, useState } from 'react';
import { Redirect, Route, Switch, generatePath } from 'react-router-dom';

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

interface Props {
    withoutHeader: boolean;
}

const MutantPage: FC<Props> = ({ withoutHeader }) => {
    const [cacheTs, setCacheTs] = useState(0);
    const { nftId } = useRouteParams(ROUTES.MUTANT);
    const { isLoading, data } = useMutantDetailsV2(nftId);
    const mutantData = useMutantParams(data, { cacheTs });
    const { color = '', mutantInfo, genoType } = mutantData || {};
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
        rarity: data.oldRarity,
        rarityColor: getRarityColor(data.oldRarity),
        description: data.name,
        isMutant: true,
    };

    if (data?.name.includes('DUCK')) {
        return (
            <Redirect
                to={generatePath(ROUTES.DUCK_MAIN_TAB, {
                    nftId,
                })}
            />
        );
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
                            src={mutantInfo?.image}
                            alt={`mutant with genotype ${genoType}`}
                        />

                        <Title size="h2" className={st.title}>
                            {mutantData?.mutantInfo.name}
                        </Title>
                        <div className={st.tagsContainer}>
                            <AnimalTags data={tagsParams} className={st.tags} tagClassName={st.tag} size="medium" />
                        </div>
                        <CosmeticItems animalType={AnimalType.MUTANTS} animalDetails={data} />
                    </div>

                    <div className={st.content}>
                        <Switch>
                            <Route path={ROUTES.MUTANT_MAIN_TAB} component={TabMain} />
                            <Route path={ROUTES.MUTANT_SEND_TAB} component={TabSend} />
                            <Route path={ROUTES.MUTANT_FARMING_TAB} component={TabFarming} />
                            <Route path={ROUTES.MUTANT_TRADE_TAB} component={TabTrade} />
                            <Redirect from={ROUTES.MUTANT_NO_TAB} to={ROUTES.MUTANT_MAIN_TAB} />
                        </Switch>
                    </div>
                </div>
            </MutariumProvider>
        </ImageCacheContext.Provider>
    );
};

export default MutantPage;
