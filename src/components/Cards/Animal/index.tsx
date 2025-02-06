import cn from 'classnames';
import { FC, ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { AllAnimalProps, AnimalColorsProps, AnimalType } from '$shared/types/animals';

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
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import { IDuckDetailsLocked } from '$shared/types/ducks';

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
    canBreed?: boolean;
    animalType: AnimalType;
    issueNumber?: number;
}

export function mutantClaimHandler(onFarming: boolean, farmingData) {
    if (onFarming && farmingData) {
        for (const key in farmingData) {
            if (farmingData.hasOwnProperty(key) && typeof farmingData[key] === 'object') {
                const item = farmingData[key];
                if (item.toClaim > 0) {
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
    } = props;

    const [cacheTs, setCacheTs] = useState(0);
    const { t } = useTranslation();

    const {
        bgColor,
        color = '',
        animalDetails,
        generationName,
        generationNumber,
    } = useAnimalParamsV2(params as IUseAnimalParams, animalType, undefined, { cacheTs }) || {};

    const animalProps = ANIMAL_PROPERTIES.find(({ animalType: type }) => type === animalType) as AnimalColorsProps;
    const href = to || getUrl(ROUTES[animalType], { nftId: assetId, tab: EAnimalTabs.MAIN });
    const { name: title, image } = animalDetails || {};
    const animalNumber = issueNumber;

    let farmingPower = 0;

    if (animalType !== AnimalType.TURTLES) {
        const fpParams = params as Exclude<AllAnimalProps, ITurtleDetailsLocked>;
        if (hasFarmingPower(fpParams)) {
            farmingPower = fpParams?.farmingPower;
        } else {
            farmingPower = fpParams.farmingParams?.estimatedFarmingPower || 0;
        }
    } else {
        farmingPower = (params as ITurtleDetailsLocked).basePower; // turtle always have basePower stored.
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
        bgColor,
        animalNumber,
        generationName,
        generationNumber,
        name,
        farmingPower,
        farmingColor: getFPColor(farmingPower),
        withoutGeneration,
        canBreed,
        rarity: 'rarity' in params ? params.rarity : undefined,
        rarityColor: 'rarity' in params ? getRarityColor(params?.rarity) : undefined,
        stakedBefore: onFarming || farmingParams?.stakedBefore,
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
        await onClick?.(params);
        setCacheTs(Date.now());
    });
    const Component = withoutAuth ? CardTemplate : Card;
    let bg = '';
    switch (true) {
        case isBirthdayEvent():
            bg = `center / cover url("/animals/birthday-bg/${color}.svg")`;
            break;
        default:
            bg = `#${animalProps.colors[color]}`;
            break;
    }

    const defaultFooter = {
        buttonSize,
        disabled: getButtonDisabled({ disabled, withoutLink, toClaim, onFarming, onClick }),
        text: getButtonText({
            animalType,
            onSale,
            onFarming,
            claim,
            buttonText,
            t,
        }),
    };

    return (
        <Component
            className={className}
            secondSectionClassName={secondSectionClassName}
            isAuth={isAuth}
            background={bg}
            coverClassName={cn(imageClassName)}
            cover={
                <>
                    <AnimalCoverContent image={image} title={title} animal={animalType} />
                    {overlay}
                </>
            }
            footerEl={footerEl}
            footer={footer || defaultFooter}
            {...{
                secondSection,
            }}
            {...(!withoutLink && { to: href })}
            {...(onClick && { onClick: getOnClick({ onFarming, claim, onClick: clickHandler }) })}
        >
            <Title as="h3" size="h2" className={st.title}>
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
