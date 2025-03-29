import cn from 'classnames';
import { FC } from 'react';
import { useMatch } from 'react-router-dom'; // Import useLocation to access the current URL

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalColorsProps, AnimalType, IAnimalDetailsLocked, IAnimalDetailsV2 } from '$shared/types/animals';
import { capitalize } from '$shared/utils';

import AnimalTags from '$/components/animal/AnimalTags';
import BackLink from '$/components/common/BackLink';
import Preloader from '$/components/common/Preloader';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';

import useAnimalDetailsV2 from '$/hooks/animals/useAnimalDetailsV2';
import { StakingItemProvider } from '$/hooks/items/UseStakingItem';
import { useRouteParams } from '$/hooks/react-router';
import { isAssetId } from '$/utils/assets';

import st from './AnimalPage.module.scss';
import { animalPageRefetchAtom, getTagsParams } from './config';

import TabFarming from './smarties/TabFarming';
import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
import TabMakeABid from '../DuckPage/smarties/TabMakeABid';
import TabRebirth from './smarties/TabRebirth';
import CosmeticItems from './smarties/CosmeticItems';
import useAnimalParamsV2, { IUseAnimalParams } from '$/hooks/animals/useAnimalParamsV2';
import { getTextColorForBackground } from '$/components/Cards/EmptyStakingItem/utils';
import { useRecoilState } from 'recoil';
import { ROUTES } from '$/constants';

interface Props {
    withoutHeader: boolean;
    animal: AnimalType;
    data?: IAnimalDetailsLocked | undefined;
}

const AnimalPage: FC<Props> = ({ withoutHeader, animal }) => {
    const { nftId } = useRouteParams(); // Assuming you still want to get nftId
    const [ts, setTs] = useRecoilState(animalPageRefetchAtom);
    const { isLoading, data, data: { achievements } = {} } = useAnimalDetailsV2(nftId, animal, ts);
    const { data: parameters, refetch } = useAnimalParamsV2(data as IUseAnimalParams, animal, {
        cacheTs: ts,
    });
    const { color = '', animalDetails, animalDetails: { name: title = '' } = {}, genoType } = parameters || {};
    const backgroundColors = ANIMAL_PROPERTIES.find(({ animalType }) => animalType === animal) as AnimalColorsProps;
    const isMainTab = useMatch(`${animal.toLowerCase()}${ROUTES.MAIN_TAB}`);
    const isFarmingTab = useMatch(`${animal.toLowerCase()}${ROUTES.FARMING_TAB}`);
    const isRebirthTab = useMatch(`${animal.toLowerCase()}${ROUTES.REBIRTH_TAB}`);
    const isSendTab = useMatch(`${animal.toLowerCase()}${ROUTES.SEND_TAB}`);
    const isMakeABidTab = useMatch(`${animal.toLowerCase()}${ROUTES.MAKE_A_BID_TAB}`);
    const isTradeTab = useMatch(`${animal.toLowerCase()}${ROUTES.TRADE_TAB}`);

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
        <StakingItemProvider>
            <div
                className={cn(
                    st.animalPage,
                    { [st.loading]: isLoading, [st.withoutHeader]: withoutHeader },
                    st[getTextColorForBackground(animal)],
                )}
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
                        <Achievements
                            className={st.achievements}
                            items={achievements}
                            itemClassName={st.achievement}
                            animalType={animal}
                        />
                    </div>

                    <CosmeticItems animalType={animal} animalDetails={data} />
                </div>

                <div className={st.content}>
                    {isMainTab && <TabMain animal={animal} refetchParameters={refetch} />}
                    {isSendTab && <TabSend animal={animal} />}
                    {isMakeABidTab && <TabMakeABid animal={animal} setTs={setTs} />}
                    {isFarmingTab && <TabFarming animal={animal} data={data as IAnimalDetailsV2} />}
                    {isTradeTab && <TabTrade animal={animal} />}
                    {isRebirthTab && <TabRebirth animal={animal} />}
                    {!isMainTab && !isSendTab && !isMakeABidTab && !isFarmingTab && !isTradeTab && !isRebirthTab && (
                        <TabMain animal={animal} refetchParameters={refetch} />
                    )}
                </div>
            </div>
        </StakingItemProvider>
    );
};

export default AnimalPage;
