/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
import { FC, ReactNode, useState } from 'react';
import cn from 'classnames';

import { DUCK_COLORS } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { IDuckMarketplaceDetails } from '$shared/types/ducks';
import { AnimalType } from '$shared/types/animals';

import useDuckDetailsWithoutExtraV2 from '$/hooks/duck/useDuckDetailsWithoutExtraV2';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useDuckParams } from '$/hooks/duck';
import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { getRarityColor } from '$/components/old-pages/Portfolio/misc';
import { EDuckTabs, TDuckCardFooter } from '$/types/duck';
import Title from '$/components/common/Title';
import DuckSoundPlayer from '$/components/duck/DuckSoundPlayer';
import DuckTags from '$/components/duck/DuckTags';
import Achievements from '$/components/duck/Achievements';
import { Props as ButtonProps } from '$/components/common/Button';
import useDuckHuntDetailsV2 from '$/hooks/duck/useHuntDetailsV2';

import { Card, CardTemplate } from '../Card';
import { getButtonDisabled } from '../DuckV2/config';
import st from '../DuckV2/Duck.module.scss';
import DuckCoverContent from '../DuckV2/DuckCoverContent';

export interface IProps {
    isAuth?: boolean;
    disabled?: boolean;
    withoutGeneration?: boolean;
    withoutExtra?: boolean;
    withoutLink?: boolean;
    withoutAuth?: boolean;
    buttonText?: ReactNode;
    buttonSize?: ButtonProps['size'];
    overlay?: ReactNode;
    params: IDuckMarketplaceDetails;
    onClick?: (params: IDuckMarketplaceDetails) => Promise<void>;
    className?: string;
    to?: string;
    secondSection?: ReactNode;
    secondSectionClassName?: string;
    imageClassName?: string;
    footer?: TDuckCardFooter;
    footerEl?: ReactNode;
}

const MarketplaceDuck: FC<IProps> = (props) => {
    const {
        isAuth,
        disabled,
        withoutGeneration,
        withoutExtra,
        withoutLink,
        withoutAuth,
        buttonSize,
        children,
        className,
        footer,
        footerEl,
        imageClassName,
        overlay,
        params,
        params: { assetId, canBreed, name, rarity, farmingParams, farmingPower, achievements, basePower },
        secondSection,
        secondSectionClassName,
        to,
        onClick,
    } = props;

    const [cacheTs] = useState(0);

    const {
        bgColor,
        color = '',
        duckDetails,
        generationName,
        generationNumber,
        genoType,
    } = useDuckParams(params, { cacheTs }) || {};

    const href = to || getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });
    const { name: title, image } = duckDetails || {};
    let achievementsData = achievements;
    let huntData;
    let fp = farmingPower || farmingParams?.estimatedFarmingPower;
    if (withoutExtra && (!achievements || !fp)) {
        const { data: duckDetailsData } = useDuckDetailsWithoutExtraV2(assetId);
        achievementsData = duckDetailsData?.achievements || [];
        fp = farmingPower || duckDetailsData?.farmingParams?.estimatedFarmingPower;
    } else if (!achievements || !fp) {
        const { data: duckDetailsData } = useDuckDetailsV2(assetId);
        achievementsData = duckDetailsData?.achievements || [];
        huntData = duckDetailsData?.hunt;
        fp = farmingPower || duckDetailsData?.farmingParams?.estimatedFarmingPower;
    } else if (!withoutExtra) {
        const { data } = useDuckHuntDetailsV2(assetId);
        huntData = data?.hunt;
    } else {
        // eslint-disable-next-line no-console
        console.log(`Duck without extra`);
    }

    const tagsParams = {
        assetId,
        bgColor,
        canBreed,
        duckNumber: params.issueNumber,
        generationName,
        generationNumber,
        name,
        rarity,
        rarityColor: getRarityColor(rarity),
        withoutGeneration,
        huntCapacityTotal: huntData ? huntData.totalCapacity : -1,
        huntCapacityLeft: huntData ? huntData.totalCapacity - huntData.laidEggs : -1,
        huntPower: rarity || -1234,
        farmingPower: fp || 0,
        stakedBefore: Boolean(basePower),
    };

    const Component = withoutAuth ? CardTemplate : Card;
    const bg = isBirthdayEvent() ? `center / cover url("/ducks/birthday-bg/${color}.svg")` : `#${DUCK_COLORS[color]}`;

    const defaultFooter = {
        buttonSize,
        disabled: getButtonDisabled({
            disabled,
            withoutLink,
            toClaim: farmingParams?.toClaim || 0,
            onClick,
        }),
    };

    return (
        <Component
            className={className}
            secondSectionClassName={secondSectionClassName}
            isAuth={isAuth}
            background={bg}
            coverClassName={cn({ [st.video]: genoType === 'WWWWWZOE' }, imageClassName)}
            cover={
                <>
                    <DuckCoverContent genoType={genoType} image={image} title={title} />
                    {overlay}
                </>
            }
            footerEl={footerEl}
            footer={footer || defaultFooter}
            {...{
                secondSection:
                    genoType === 'WWWWSXSR' ? <DuckSoundPlayer audioSrc="/audio/duck_WWWWSXSR.mp3" /> : secondSection,
            }}
            {...(!withoutLink && { to: href })}
        >
            <Title as="h3" size="h2" className={st.title}>
                {title}
            </Title>

            <DuckTags data={tagsParams} className={st.tags} />

            <Achievements
                className={st.achievements}
                items={achievementsData}
                itemClassName={st.achievement}
                animalType={AnimalType.DUCKS}
            />

            {children}
        </Component>
    );
};

export default MarketplaceDuck;
