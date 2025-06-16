import { FC, ReactNode, useState } from 'react';
import cn from 'classnames';

import { DUCK_COLORS } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { IDuckMarketplaceDetails } from '$shared/types/ducks';
import { AnimalType } from '$shared/types/animals';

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
import useAnimalParamsV2 from '$/hooks/animals/useAnimalParamsV2';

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
        params: { assetId, canBreed, name, rarity, farmingParams, farmingPower, achievements, basePower, connections },
        secondSection,
        secondSectionClassName,
        to,
        onClick,
    } = props;

    const [cacheTs] = useState(0);

    const { data } = useAnimalParamsV2({ assetId, connections, locks: [], name }, AnimalType.DUCKS, { cacheTs }) || {};

    const href = to || getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });
    const { animalDetails, genoType } = data || {};
    const achievementsData = achievements;
    let huntData;
    const fp = farmingPower || farmingParams?.estimatedFarmingPower;

    if (!withoutExtra) {
        const { data } = useDuckHuntDetailsV2(assetId);
        huntData = data?.hunt;
    }

    const tagsParams = {
        assetId,
        bgColor: data?.bgColor,
        canBreed,
        duckNumber: params.issueNumber,
        generationName: data?.generationName,
        generationNumber: data?.generationNumber,
        name,
        rarity,
        rarityColor: getRarityColor(rarity),
        withoutGeneration,
        huntCapacityTotal: huntData ? huntData.totalCapacity : -1,
        huntCapacityLeft: huntData ? huntData.totalCapacity - huntData.laidEggs : -1,
        huntPower: Math.round(rarity) || -1234,
        farmingPower: fp || 0,
        stakedBefore: Boolean(basePower),
    };

    const Component = withoutAuth ? CardTemplate : Card;
    let bg = '';
    if (data) {
        if (isBirthdayEvent()) {
            bg = `center / cover url("/ducks/birthday-bg/${data.color}.svg")`;
        } else {
            bg = `#${DUCK_COLORS[data.color]}`;
        }
    }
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
                    <DuckCoverContent genoType={genoType} image={animalDetails?.image} title={animalDetails?.name} />
                    {overlay}
                </>
            }
            footerEl={footerEl}
            footer={footer || defaultFooter}
            {...{
                secondSection:
                    genoType === 'WWWWSXSR' || genoType === 'WWWWZEUS' ? (
                        <DuckSoundPlayer audioSrc={`/audio/${genoType}.mp3`} />
                    ) : (
                        secondSection
                    ),
            }}
            {...(!withoutLink && { to: href })}
        >
            <Title as="h3" size="h2" className={st.title}>
                {animalDetails?.name}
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
