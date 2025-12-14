import cn from 'classnames';
import { FC, ReactNode, useMemo, useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AllAnimalProps, AnimalType } from '$shared/types/animals';

import AnimalTags from '$/components/animal/AnimalTags';
import { Props as ButtonProps } from '$/components/common/Button';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import ROUTES from '$/constants/routes';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { EAnimalTabs, TAnimalCardFooter } from '$/types/animal';
import { getToClaim } from '$/utils/ducks';
import getUrl from '$/utils/getUrl';

import { Card, CardTemplate } from '../Card';
import st from './Animal.module.scss';
import AnimalCoverContent from './AnimalCoverContent';
import { getButtonDisabled, getButtonText, getOnClick } from './config';
import useAnimalParamsV2, { IUseAnimalParams } from '$/hooks/animals/useAnimalParamsV2';
import { hasFarmingPower, hasMutantToClaim, hasToClaimDefault } from './typeGuards';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import AnimalStakedFooter from '../DuckV2/StakedFooter';
import { getTextColorForBackground } from '../EmptyStakingItem/utils';
import { authService } from '$/services/authentication';
import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import transactionService from '$/services/api/transaction/instance';
import { showSuccessMessage } from '$/services/utils';
import { generatePath, useNavigate } from 'react-router';
import useAnimalCardFarmingHandlers from './hooks';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import { findRebirthFeeKey } from '$/pages/AnimalPage/config';
import { TDuckCardFooter } from '$/types/duck';
import handleReborn from '$/pages/AnimalPage/smarties/TabRebirth/HandleReborn';
import { useJackpotColorSelection } from '$/hooks/animals/useJackpotColorSelection';

export interface IProps {
    isAuth?: boolean;
    disabled?: boolean;
    withoutGeneration?: boolean;
    withoutLink?: boolean;
    withoutAuth?: boolean;
    buttonText?: ReactNode;
    buttonSize?: ButtonProps['size'];
    overlay?: ReactNode;
    params: Exclude<AllAnimalProps, IDuckDetailsLocked>;
    onClick?: (params: AllAnimalProps) => Promise<void>;
    className?: string;
    to?: string;
    secondSection?: ReactNode;
    secondSectionClassName?: string;
    imageClassName?: string;
    footer?: TAnimalCardFooter;
    footerEl?: ReactNode;
    animalType: AnimalType;
    imageUrl?: string;
    refetch?: () => void;
}

export function mutantClaimHandler(onFarming: boolean, farmingData) {
    if (onFarming && farmingData) {
        for (const key in farmingData) {
            if (farmingData.hasOwnProperty(key) && typeof farmingData[key] === 'object') {
                const item = farmingData[key];
                if (item?.toClaim > 0) {
                    return 1;
                }
            }
        }
        return 0;
    }
    return 0;
}

const Animal: FC<IProps> = (props) => {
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
        params: { assetId, canBreed, name, onFarming, onSale, farmingParams, issueNumber },
        secondSection,
        secondSectionClassName,
        to,
        onClick,
        animalType,
        imageUrl,
        refetch,
    } = props;

    const [cacheTs, setCacheTs] = useState(0);
    const [isButtonClicked, setIsButtonClicked] = useState(false);
    const [stableAnimalData, setStableAnimalData] = useState<any>(null);
    const persistentDataRef = useRef<any>(null);
    const buttonClickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const { t } = useTranslation(['PortfolioPage', 'AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { authType } = useAuth();
    const navigate = useNavigate();
    const { data } = useAnimalParamsV2(params as IUseAnimalParams, animalType, { cacheTs }) || {};

    // Storage key for this specific animal
    const storageKey = `animal-cache-${assetId}-${animalType}`;

    // Load cached data from localStorage on mount
    useEffect(() => {
        try {
            const cachedData = localStorage.getItem(storageKey);
            if (cachedData) {
                const parsed = JSON.parse(cachedData);
                setStableAnimalData(parsed);
                persistentDataRef.current = parsed;
            }
        } catch (error) {
            console.log('Failed to load cached animal data:', error);
        }
    }, [storageKey]);

    // Cache valid data to prevent flickering during button clicks
    useEffect(() => {
        if (data && data.animalDetails && !isButtonClicked) {
            const dataToCache = {
                ...data,
                animalDetails: { ...data.animalDetails },
                color: data.color,
                fullColor: data.fullColor,
                bgColor: data.bgColor,
                timestamp: Date.now(),
            };

            // Update both state and ref
            setStableAnimalData(dataToCache);
            persistentDataRef.current = dataToCache;

            // Store in localStorage
            try {
                localStorage.setItem(storageKey, JSON.stringify(dataToCache));
            } catch (error) {
                console.warn('Failed to cache animal data:', error);
            }
        }
    }, [data, isButtonClicked, storageKey]);

    // Reset button clicked state after a delay
    useEffect(() => {
        if (isButtonClicked) {
            // Clear existing timeout
            if (buttonClickTimeoutRef.current) {
                clearTimeout(buttonClickTimeoutRef.current);
            }

            // Set new timeout
            buttonClickTimeoutRef.current = setTimeout(() => {
                setIsButtonClicked(false);
                buttonClickTimeoutRef.current = null;
            }, 5000); // Increased to 5 seconds for better stability

            return () => {
                if (buttonClickTimeoutRef.current) {
                    clearTimeout(buttonClickTimeoutRef.current);
                }
            };
        }
    }, [isButtonClicked]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            // Save current stable data before unmount
            if (stableAnimalData) {
                try {
                    localStorage.setItem(storageKey, JSON.stringify(stableAnimalData));
                } catch (error) {
                    console.warn('Failed to save data on unmount:', error);
                }
            }
        };
    }, [storageKey, stableAnimalData]);

    // Use stable data - priority: current stable state > cached ref > fresh data > fallback
    const getStableData = () => {
        if (isButtonClicked) {
            return stableAnimalData || persistentDataRef.current || data;
        }
        return data || stableAnimalData || persistentDataRef.current;
    };

    const stableData = getStableData();

    const animalColor = stableData?.color;
    const animalName = stableData?.animalDetails?.name || name || '';
    const isJackpot = animalColor === 'U';

    // Jackpot color selection hook
    const { showColorSelection, stakingItems, refetchStakingItems } = useJackpotColorSelection(animalType, animalName);

    // Create a combined refetch that updates both animal and staking items
    const combinedRefetch = useEffectiveCallback(() => {
        if (refetch) refetch();
        if (refetchStakingItems) refetchStakingItems();
    });

    // Centralized button click handler
    const handleButtonClick = useEffectiveCallback(() => {
        if (!isButtonClicked) {
            setIsButtonClicked(true);
            // Force cache current stable data
            if (stableAnimalData) {
                persistentDataRef.current = stableAnimalData;
            }
        }
    });

    const { handleSend, handleBuyAndSend, userHasStakingItems } = useAnimalCardFarmingHandlers(
        animalType,
        assetId,
        animalColor,
        animalName,
        combinedRefetch,
    );

    // Wrap handlers to set button clicked state
    const wrappedHandleSend = useEffectiveCallback(async () => {
        handleButtonClick();

        if (isJackpot) {
            showColorSelection(async (selectedColor) => selectedColor && (await handleSend(selectedColor)));
        } else {
            await handleSend();
        }
    });

    const wrappedHandleBuyAndSend = useEffectiveCallback(async () => {
        handleButtonClick();

        if (isJackpot) {
            showColorSelection(async (selectedColor) => {
                // console.log({ selectedColor });
                if (!selectedColor) return;
                const hasSelectedPerch = stakingItems && stakingItems[selectedColor] > 0;
                await (hasSelectedPerch ? handleSend(selectedColor) : handleBuyAndSend(selectedColor));
            });
        } else {
            await handleBuyAndSend();
        }
    });

    // Always call hooks - never conditionally, but only for non-mutants
    const shouldShowRebirth = !onSale && !onFarming && animalType !== AnimalType.MUTANTS;
    const rebirthFeeKey = shouldShowRebirth ? findRebirthFeeKey(animalType) : 'extraFee'; // fallback to valid key
    const { data: firstRebirthPrice } = useOracleStaticValue(rebirthFeeKey);
    const { data: secondRebirthPrice = 0 } = useOracleStaticValue(
        shouldShowRebirth ? findRebirthFeeKey(animalType, 2) : 'extraFee',
    );
    const { data: thirdRebirthPrice = 0 } = useOracleStaticValue(
        shouldShowRebirth ? findRebirthFeeKey(animalType, 3) : 'extraFee',
    );
    const { discountedPrice, spentCoupons } = useDiscountedPrice(
        shouldShowRebirth && thirdRebirthPrice ? (thirdRebirthPrice as integer) : null,
    );

    const animalProps = ANIMAL_PROPERTIES[animalType];
    const href = to || getUrl(ROUTES[animalType], { nftId: assetId, tab: EAnimalTabs.MAIN });

    const title = stableData?.animalDetails?.name || name;
    const image = stableData?.animalDetails?.image || imageUrl;
    const animalNumber = issueNumber;

    let farmingPower = 0;
    const fpParams = params;
    if (hasFarmingPower(fpParams)) {
        farmingPower = fpParams?.farmingPower;
    } else {
        farmingPower = fpParams.farmingParams?.estimatedFarmingPower || 0;
    }

    let toClaim = 0;
    if (animalType !== AnimalType.MUTANTS) {
        const claimParams = params as Exclude<AllAnimalProps, IMutantDetailsLocked>;
        if (hasToClaimDefault(claimParams.farmingParams)) {
            toClaim = claimParams.farmingParams.toClaim;
        }
    } else {
        const mutantClaim = params as IMutantDetailsLocked;
        if (hasMutantToClaim(mutantClaim.farmingParams))
            toClaim = mutantClaimHandler(!!onFarming, mutantClaim.farmingParams);
    }

    const tagsParams = {
        assetId,
        bgColor: stableData?.bgColor,
        animalNumber,
        generationName: stableData?.generationName,
        generationNumber: stableData?.generationNumber,
        name,
        farmingPower,
        farmingColor: getFPColor(farmingPower),
        withoutGeneration,
        canBreed,
        rarity: 'rarity' in params ? params.rarity : undefined,
        rarityColor: 'rarity' in params ? getRarityColor(params?.rarity) : undefined,
        stakedBefore: onFarming || farmingParams?.stakedBefore,
        isMutant: animalType === AnimalType.MUTANTS,
    };

    const claim = useMemo(() => {
        if (animalType === AnimalType.MUTANTS && onFarming) {
            return mutantClaimHandler(onFarming, params.farmingParams);
        }
        if (onFarming) {
            return Number((getToClaim(toClaim) / 1e6).toFixed(4));
        }
        return Number((toClaim / 100).toFixed(4));
    }, [toClaim, onFarming, animalType, params.farmingParams]);
    const clickHandler = useEffectiveCallback(async () => {
        handleButtonClick(); // Use centralized handler
        await onClick?.(params);
        setCacheTs(Date.now());
    });
    const Component = withoutAuth ? CardTemplate : Card;
    const isMutant = animalType === AnimalType.MUTANTS;
    // Use fallback color to prevent flickering during data loading
    const bg = stableData?.fullColor
        ? `#${stableData.fullColor}`
        : stableData?.color && animalProps?.colors?.[stableData.color]
          ? `#${animalProps.colors[stableData.color]}`
          : '#ffffff';
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const onUnstake = async () => {
        if (!refetch) return;
        handleButtonClick(); // Use centralized handler
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeAnimalNFT,
            authType,
            assetId,
            extraFee,
            animalType,
        );
        await waitForTransaction();
        if (refetch) {
            refetch();
        }
        showSuccessMessage(t, 'success', { ns: 'translations' });
    };

    // Memoize footer text to prevent unnecessary recalculations during re-renders
    const footerText = useMemo(
        () =>
            getButtonText({
                animalType,
                onSale,
                onFarming,
                claim,
                buttonText,
                t,
            }),
        [animalType, onSale, onFarming, claim, buttonText, t],
    );

    const defaultFooter: TDuckCardFooter = {
        buttonSize,
        disabled: getButtonDisabled({ disabled, withoutLink, toClaim, onFarming, onClick }),
        text: footerText,
        buttonClassName: st[getTextColorForBackground(animalType)],
    };
    const stakedFooter = (
        <AnimalStakedFooter
            buttonText={footerText}
            onClick={clickHandler}
            onUnstake={onUnstake}
            buttonColor={getTextColorForBackground(animalType)}
        />
    );

    const selectedFooter = (() => {
        if (footerEl) return footerEl;
        if (onFarming) return stakedFooter;
    })();

    // Only set footer properties conditionally, not hooks
    if (shouldShowRebirth && firstRebirthPrice && !buttonText) {
        const showWavesPrice = ((firstRebirthPrice as integer) || 0) / 1e8;
        defaultFooter.rebirthButton = {
            text: getButtonText({
                animalType,
                claim: 0,
                t,
                rebirth: true,
            }),
            onClick: async () => {
                handleButtonClick(); // Use centralized handler
                handleReborn({
                    navigate,
                    generatePath,
                    t,
                    authType,
                    extraFee,
                    assetId,
                    animal: animalType,
                    showWavesPrice,
                    firstRebirthPrice,
                    secondRebirthPrice,
                    discountedPrice,
                    spentCoupons,
                });
            },
        };
        defaultFooter.text = t('farming_tab.button_free_text');
        defaultFooter.onClick = userHasStakingItems ? wrappedHandleSend : wrappedHandleBuyAndSend;
    }

    return (
        <Component
            key={`${assetId}-${animalType}`}
            className={className}
            secondSectionClassName={secondSectionClassName}
            isAuth={isAuth}
            background={bg}
            isMutant={isMutant}
            coverClassName={cn(imageClassName)}
            cover={
                <>
                    <AnimalCoverContent image={imageUrl || image} title={title} animal={animalType} />
                    {overlay}
                </>
            }
            footerEl={selectedFooter}
            footer={footer || defaultFooter}
            {...{
                secondSection,
            }}
            {...(!withoutLink && { to: href })}
            {...(onClick && { onClick: getOnClick({ onFarming, claim, onClick: clickHandler }) })}
        >
            <Title as="h3" size="h2" className={cn(st.title, st[getTextColorForBackground(animalType)])}>
                {title}
            </Title>
            <AnimalTags data={tagsParams} className={st.tags} />
            <Achievements
                className={st.achievements}
                items={params.achievements}
                itemClassName={st.achievement}
                animalType={animalType}
            />
            {children}
        </Component>
    );
};

export default Animal;
