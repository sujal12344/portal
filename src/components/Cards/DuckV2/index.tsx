/* eslint-disable react-hooks/exhaustive-deps */

import cn from 'classnames';
import { FC, ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DUCK_COLORS } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { getAddress } from '$shared/domain/constants';
import { AnimalType } from '$shared/types/animals';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';

import { Props as ButtonProps } from '$/components/common/Button';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';
import DuckSoundPlayer from '$/components/duck/DuckSoundPlayer';
import DuckTags from '$/components/duck/DuckTags';
import { getRarityColor } from '$/components/old-pages/Portfolio/misc';
import ROUTES from '$/constants/routes';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { EDuckTabs, TDuckCardFooter } from '$/types/duck';
import { getToClaim } from '$/utils/ducks';
import getUrl from '$/utils/getUrl';

import { Card, CardTemplate } from '../Card';
import { getButtonDisabled, getButtonText, getOnClick, getOnUnstake } from './config';
import st from './Duck.module.scss';
import DuckCoverContent from './DuckCoverContent';
import useAnimalParamsV2 from '$/hooks/animals/useAnimalParamsV2';
import AnimalStakedFooter from './StakedFooter';
import { WithHuntParams } from '$shared/types';
import { generatePath, useNavigate } from 'react-router';
import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import { toEggs } from '$shared/domain/amounts';
import useDuckCardFarmingHandlers from './hooks';
import { findRebirthFeeKey } from '$/pages/AnimalPage/config';
import handleReborn from '$/pages/DuckPage/smarties/TabRebirth/HandleReborn';
import { usePerches } from '$/hooks/items/UsePerches';
import { useJackpotColorSelection } from '$/hooks/animals/useJackpotColorSelection';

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
    params: IDuckDetailsLocked & Partial<WithHuntParams>;
    onClick?: (params: IDuckDetailsV2) => Promise<void>;
    className?: string;
    to?: string;
    secondSection?: ReactNode;
    secondSectionClassName?: string;
    imageClassName?: string;
    footer?: TDuckCardFooter;
    footerEl?: ReactNode;
    refetch?: () => void;
}

const DuckV2: FC<IProps> = (props) => {
    const {
        isAuth,
        disabled,
        withoutGeneration,
        withoutLink,
        withoutAuth,
        buttonSize,
        buttonText,
        children,
        className,
        footer,
        footerEl,
        imageClassName,
        overlay,
        params,
        params: {
            assetId,
            canBreed,
            inWars,
            name,
            onFarming,
            onFarmingVegg,
            onSale,
            rarity,
            huntRarity,
            inRental,
            inHunt,
            farmingParams,
            farmingPower,
            achievements,
            veggFarmingParams,
            basePower,
            hunt,
        },
        secondSection,
        secondSectionClassName,
        to,
        onClick,
        refetch,
    } = props;

    const VEGG_FARMING_DAPP = getAddress('VEGG_FARMING_DAPP');
    const locks = (params as unknown as { locks: Array<{ dApp: string }> }).locks;
    const isOnVeggFarming = locks?.some((lock) => lock.dApp === VEGG_FARMING_DAPP);
    const [cacheTs, setCacheTs] = useState(isOnVeggFarming ? Date.now() : 0);

    const { t } = useTranslation(['PortfolioPage', 'AnimalPage', 'CommonPage'], { nsMode: 'fallback' });
    const { authType } = useAuth();
    const navigate = useNavigate();
    const { data: duckRebirthPrice } = useOracleStaticValue('duckRebirthAmount');

    const { discountedPrice = 0, spentCoupons = 0 } = useDiscountedPrice(duckRebirthPrice, true);
    const { data: secondRebirthPrice = 0 } = useOracleStaticValue(findRebirthFeeKey(AnimalType.DUCKS, 2));
    const { data: thirdRebirthPrice = 0 } = useOracleStaticValue(findRebirthFeeKey(AnimalType.DUCKS, 3));
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const rebirthPrice = toEggs(discountedPrice);

    const { data } = useAnimalParamsV2(params, AnimalType.DUCKS, { cacheTs }) || {};

    const duckColor = data?.color || '';
    const duckName = data?.animalDetails?.name || name || '';
    const isJackpot = duckColor === 'U';

    // Get perches with refetch capability
    const { data: perches, refetch: refetchPerches } = usePerches();

    // Jackpot color selection hook - pass perches explicitly for ducks
    const { showColorSelection } = useJackpotColorSelection(AnimalType.DUCKS, duckName, perches);

    // Create a combined refetch that updates both duck and perches
    const combinedRefetch = useEffectiveCallback(() => {
        if (refetch) refetch();
        if (refetchPerches) refetchPerches();
    });

    // Use duck card farming handlers for instant updates
    const { handleSend, handleBuyAndSend, userHasPerches } = useDuckCardFarmingHandlers(
        assetId,
        duckColor,
        duckName,
        combinedRefetch,
    );

    // Wrap handlers for jackpot color selection
    const wrappedHandleSend = useEffectiveCallback(async () => {
        if (isJackpot) {
            showColorSelection(async (selectedColor) => selectedColor && (await handleSend(selectedColor)));
        } else {
            await handleSend();
        }
    });

    const wrappedHandleBuyAndSend = useEffectiveCallback(async () => {
        if (isJackpot) {
            showColorSelection(async (selectedColor) => {
                // console.log({selectedColor});
                if (!selectedColor) return;
                const hasSelectedPerch = perches && perches[selectedColor] > 0;
                await (hasSelectedPerch ? handleSend(selectedColor) : handleBuyAndSend(selectedColor));
            });
        } else {
            await handleBuyAndSend();
        }
    });

    const href = to || getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });
    const { name: title, image } = data?.animalDetails || {};
    const fp = farmingPower || farmingParams?.estimatedFarmingPower;
    let house: { title: string; value: number; type: string } | null = null;
    const megaHouse = getAddress('MEGA_DUCK_HOUSE_DAPP');
    const duckHouse = getAddress('DUCK_HOUSE_DAPP');
    const xmasStable = getAddress('XMAS_STBLE_DAPP');

    if (locks) {
        for (const lock of locks)
            if (lock.dApp === megaHouse) {
                house = { title: 'MEGA DUCK HOUSE', value: 15, type: 'ART-BIGHOUSE' };
            } else if (lock.dApp === duckHouse) {
                house = { title: 'DUCK HOUSE', value: 30, type: 'ART-HOUSE' };
            } else if (lock.dApp === xmasStable) {
                house = { title: 'XMAS STABLE', value: 5, type: 'ART-XMAS_STBLE' };
            }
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
        huntCapacityTotal: hunt ? hunt.totalCapacity : -1,
        huntCapacityLeft: hunt ? hunt.totalCapacity - hunt.laidEggs : -1,
        huntPower: huntRarity || -1234,
        farmingPower: fp || 0,
        stakedBefore: Boolean(basePower),
        veggFarmingPower: params.veggFarmingPower,
        houseType: house,
    };
    const claim = useMemo(() => {
        if (onFarming) {
            return Number((getToClaim(farmingParams?.toClaim) / 1e6).toFixed(4));
        }
        return Number(((getToClaim(farmingParams?.toClaim) ?? 0) / 100).toFixed(4));
    }, [onFarming, getToClaim(farmingParams?.toClaim)]);

    const veggClaim = useMemo(() => {
        if (onFarmingVegg) {
            return Number((getToClaim(veggFarmingParams?.toClaim) / 1e8).toFixed(4));
        }
        return Number(((veggFarmingParams?.toClaim ?? 0) / 100).toFixed(4));
    }, [onFarmingVegg, veggFarmingParams?.toClaim]);

    const clickHandler = useEffectiveCallback(async () => {
        await onClick?.(params);
        setCacheTs(Date.now());
    });

    const Component = withoutAuth ? CardTemplate : Card;
    let bg = '';
    if (data) {
        if (isBirthdayEvent()) {
            bg = `center / cover url("/ducks/birthday-bg/${data.color}.svg")`;
        } else {
            bg = `#${DUCK_COLORS[data.color]}`;
        }
    }

    const defaultFooter: TDuckCardFooter = {
        buttonSize,
        disabled: getButtonDisabled({
            disabled,
            withoutLink,
            toClaim: farmingParams?.toClaim || 0,
            veggClaim: veggFarmingParams?.toClaim || 0,
            onClick,
            onFarmingVegg,
            onFarming,
        }),
        text: getButtonText({
            onSale,
            onFarming,
            onFarmingVegg,
            inWars,
            claim,
            veggClaim: veggFarmingParams?.toClaim || 0,
            buttonText,
            t,
            inRental,
            // status: status as RentalDuckStatus,
            inHunt,
        }),
    };

    const onUnstake = getOnUnstake({
        onFarming,
        house,
        inWars,
        assetId,
        refetch,
    });
    const isStaked = onFarming || onFarmingVegg || inWars;
    const stakedFooter = (
        <AnimalStakedFooter onClick={clickHandler} buttonText={defaultFooter.text} onUnstake={onUnstake} />
    );

    const selectedFooter = (() => {
        if (footerEl) return footerEl;
        if (isStaked && !onFarmingVegg) return stakedFooter;
    })();

    if (!inRental && !onFarming && !onFarmingVegg && !onSale && !inWars && !inHunt && !buttonText) {
        defaultFooter.rebirthButton = {
            text: getButtonText({
                claim: 0,
                veggClaim: 0,
                t,
                rebirth: true,
            }),
            onClick: async () => {
                handleReborn({
                    navigate,
                    generatePath,
                    t,
                    authType,
                    rebirthPrice,
                    secondRebirthPrice,
                    thirdRebirthPrice,
                    duckRebirthPrice,
                    extraFee,
                    assetId,
                    spentCoupons,
                    discountedPrice,
                });
            },
        };
        // console.log('🚀 DuckV2 rebirthButton added:', defaultFooter.rebirthButton, userHasPerches);
        defaultFooter.text = t('farming_tab.button_free_text');
        defaultFooter.onClick = userHasPerches ? wrappedHandleSend : wrappedHandleBuyAndSend;
    }

    return (
        <Component
            className={className}
            secondSectionClassName={secondSectionClassName}
            isAuth={isAuth}
            background={bg}
            coverClassName={cn({ [st.video]: data?.genoType === 'WWWWWZOE' }, imageClassName)}
            cover={
                <>
                    <DuckCoverContent genoType={data?.genoType} image={image} title={title} />
                    {overlay}
                </>
            }
            footerEl={selectedFooter}
            footer={footer || defaultFooter}
            {...{
                secondSection:
                    data?.genoType === 'WWWWSXSR' || data?.genoType === 'WWWWZEUS' ? (
                        <DuckSoundPlayer audioSrc={`/audio/${data.genoType}.mp3`} />
                    ) : (
                        secondSection
                    ),
            }}
            {...(!withoutLink && { to: href })}
            {...(onClick && {
                onClick: getOnClick({
                    claim,
                    veggClaim,
                    onClick: clickHandler,
                    onFarmingVegg,
                    onFarming,
                }),
            })}
        >
            <Title as="h3" size="h2" className={st.title}>
                {title}
            </Title>

            <DuckTags data={tagsParams} className={st.tags} />

            <Achievements
                className={st.achievements}
                items={achievements}
                itemClassName={st.achievement}
                animalType={AnimalType.DUCKS}
            />

            {children}
        </Component>
    );
};

export default DuckV2;
