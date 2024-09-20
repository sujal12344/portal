import React, { FC, useMemo, useState } from 'react';
import { generatePath, Redirect, Route, Switch } from 'react-router-dom';
import cn from 'classnames';

import { MUTANT_COLORS } from '$shared/constants/mutants';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import Title from '$/components/common/Title';
import Preloader from '$/components/common/Preloader';
import BackLink from '$/components/common/BackLink';
import { isAssetId } from '$/utils/assets';
import useMutantParams from '$/hooks/mutant/useMutantParams';
import { MutariumProvider } from '$/hooks/items/useMutariums';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import useMutantDetailsV2 from '$/hooks/mutant/useMutantDetailsV2';
import AnimalTags from '$/components/animal/AnimalTags';

import ImageCacheContext from './contexts/ImageCacheContext';
import TabMain from './smarties/TabMain';
import st from './MutantPage.module.scss';
import TabSend from './smarties/TabSend';
import TabFarming from './smarties/TabFarming';
import TabTrade from './smarties/TabTrade';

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
        mutantNumber: data.issueNumber,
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
                            {data?.name}
                        </Title>
                        <div className={st.tagsContainer}>
                            <AnimalTags data={tagsParams} className={st.tags} tagClassName={st.tag} size="medium" />
                        </div>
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
