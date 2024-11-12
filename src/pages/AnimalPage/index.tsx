/* eslint-disable react/display-name */
import cn from 'classnames';
import { FC, useMemo, useState } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalColorsProps, AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { capitalize } from '$shared/utils';

import AnimalTags from '$/components/animal/AnimalTags';
import BackLink from '$/components/common/BackLink';
import Preloader from '$/components/common/Preloader';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';
import { ROUTES } from '$/constants';
import { useAnimalParams } from '$/hooks/animals';
import useAnimalDetailsV2 from '$/hooks/animals/useAnimalDetailsV2';
import { StakingItemProvider } from '$/hooks/items/UseStakingItem';
import { useRouteParams } from '$/hooks/react-router';
import { isAssetId } from '$/utils/assets';

import st from './AnimalPage.module.scss';
import { getTagsParams } from './config';
import ImageCacheContext from './contexts/ImageCacheContext';
import TabFarming from './smarties/TabFarming';
import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
// import TabRebirth from './smarties/TabRebirth';
import TabMakeABid from '../DuckPage/smarties/TabMakeABid';
import TabRebirth from './smarties/TabRebirth';
import CosmeticItems from './smarties/CosmeticItems';

interface Props {
    withoutHeader: boolean;
    animal: AnimalType;
    data?: IAnimalDetailsV2 | undefined;
}

const AnimalPage: FC<Props> = ({ withoutHeader, animal }) => {
    const [cacheTs, setCacheTs] = useState(0);
    const { nftId } = useRouteParams(ROUTES[animal]);
    const { isLoading, data, data: { achievements } = {} } = useAnimalDetailsV2(nftId, animal);
    const parameters = useAnimalParams(data, animal, cacheTs);
    const { color = '', animalDetails, animalDetails: { name: title = '' } = {}, genoType } = parameters || {};
    const contextValue = useMemo(() => ({ resetImageCache: () => setCacheTs(Date.now()) }), [setCacheTs]);
    const backgroundColors = ANIMAL_PROPERTIES.find(({ animalType }) => animalType === animal) as AnimalColorsProps;

    if (!isAssetId(nftId)) {
        return (
            <Title size="h2" className={st.title}>
                {nftId} is not a canine id
            </Title>
        );
    }

    if (isLoading) {
        return <Preloader />;
    }

    if (!data || !parameters) {
        return null;
    }

    return (
        <ImageCacheContext.Provider value={contextValue}>
            <StakingItemProvider>
                <div
                    className={cn(st.animalPage, { [st.loading]: isLoading, [st.withoutHeader]: withoutHeader })}
                    style={{ backgroundColor: `#${backgroundColors.colors[color]}` }}
                >
                    <div className={st.imageContainer}>
                        <BackLink className={st.backLink} />

                        <img
                            className={st.animalImage}
                            src={animalDetails?.image}
                            alt={`${capitalize(animal.toLowerCase())} with genotype ${genoType}`}
                        />

                        <Title size="h2" className={st.title}>
                            {title}
                        </Title>

                        <div className={st.tagsContainer}>
                            <AnimalTags
                                className={st.tags}
                                tagClassName={st.tag}
                                data={getTagsParams({ data, parameters })}
                                size="medium"
                            />
                            {/* <AchievementsAnimal             Enable it when another animals had different achievements.
                                className={st.achievements}
                                items={achievements}
                                itemClassName={st.achievement}
                                animal={animal}
                            /> */}
                            <Achievements
                                className={st.achievements}
                                items={achievements}
                                itemClassName={st.achievement}
                                animalType={animal}
                            />
                        </div>

                        <CosmeticItems animalType={animal} />
                    </div>

                    <div className={st.content}>
                        <Switch>
                            <Route
                                path={ROUTES[`${animal}_MAIN_TAB`]}
                                render={(routeProps) => <TabMain animal={animal} {...routeProps} />}
                            />
                            <Route
                                path={ROUTES[`${animal}_SEND_TAB`]}
                                render={(routeProps) => <TabSend animal={animal} {...routeProps} />}
                            />
                            <Route
                                path={ROUTES[`${animal}_MAKE_A_BID_TAB`]}
                                render={(routeProps) => <TabMakeABid animal={animal} {...routeProps} />}
                            />
                            <Route
                                path={ROUTES[`${animal}_FARMING_TAB`]}
                                render={(routeProps) => <TabFarming animal={animal} data={data} {...routeProps} />}
                            />
                            <Route
                                path={ROUTES[`${animal}_TRADE_TAB`]}
                                render={(routeProps) => <TabTrade animal={animal} {...routeProps} />}
                            />
                            <Route
                                path={ROUTES[`${animal}_REBIRTH_TAB`]}
                                render={(routeProps) => <TabRebirth animal={animal} {...routeProps} />}
                            />
                            <Redirect from={ROUTES[`${animal}_NO_TAB`]} to={ROUTES[`${animal}_MAIN_TAB`]} />
                        </Switch>
                    </div>
                </div>
            </StakingItemProvider>
        </ImageCacheContext.Provider>
    );
};

export default AnimalPage;
