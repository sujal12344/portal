import cn from 'classnames';
import { FC, ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MUTANT_COLORS } from '$shared/constants/mutants';
import { isBirthdayEvent } from '$shared/domain/events';
import { AnimalType } from '$shared/types/animals';
import { IMutantDetailsLocked } from '$shared/types/mutants';

import AnimalTags from '$/components/animal/AnimalTags';
import { Props as ButtonProps } from '$/components/common/Button';
import Title from '$/components/common/Title';
import Achievements from '$/components/duck/Achievements';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import ROUTES from '$/constants/routes';
import { useAnimalParams } from '$/hooks/animals';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { EMutantTabs, TMutantCardFooter } from '$/types/mutant';
import getUrl from '$/utils/getUrl';

import { Card, CardTemplate } from '../Card';
import { getButtonDisabled, getButtonText, getOnClick } from './config';
import st from './Mutant.module.scss';
import MutantCoverContent from './MutantCoverContent';
import useAnimalParamsV2 from '$/hooks/animals/useAnimalParamsV2';

export interface IProps {
    isAuth?: boolean;
    disabled?: boolean;
    withoutGeneration?: boolean;
    withoutLink?: boolean;
    withoutAuth?: boolean;
    buttonText?: ReactNode;
    buttonSize?: ButtonProps['size'];
    overlay?: ReactNode;
    params: IMutantDetailsLocked;
    onClick?: (params: IMutantDetailsLocked) => Promise<void>;
    className?: string;
    to?: string;
    secondSection?: ReactNode;
    secondSectionClassName?: string;
    imageClassName?: string;
    footer?: TMutantCardFooter;
    footerEl?: ReactNode;
    canBreed?: boolean;
}
function claimHandler(onFarming, farmingData) {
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
const Mutant: FC<IProps> = (props) => {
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
        params: { assetId, name, onFarming, onSale, farmingParams, issueNumber, farmingPower, oldRarity },
        secondSection,
        secondSectionClassName,
        to,
        onClick,
    } = props;

    const [cacheTs, setCacheTs] = useState(0);
    const { t } = useTranslation();

    const {
        bgColor,
        color = '',
        animalDetails,
        generationName,
        generationNumber,
    } = useAnimalParamsV2(params, AnimalType.MUTANTS, undefined, { cacheTs }) || {};
    const href = to || getUrl(ROUTES.MUTANT, { nftId: assetId, tab: EMutantTabs.MAIN });
    const { name: title, image } = animalDetails || {};
    const farmData = farmingParams?.estimatedFarmingPower;
    const tagsParams = {
        assetId,
        bgColor,
        animalNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        farmingPower: farmingPower || farmData || 0,
        farmingColor: getFPColor(farmData),
        withoutGeneration,
        rarity: oldRarity,
        rarityColor: getRarityColor(oldRarity),
        stakedBefore: onFarming || farmingParams?.stakedBefore || !!farmingPower,
        isMutant: true,
    };

    const claim = claimHandler(onFarming, farmingParams);

    const clickHandler = useEffectiveCallback(async () => {
        await onClick?.(params);
        setCacheTs(Date.now());
    });
    const Component = withoutAuth ? CardTemplate : Card;
    const bg = isBirthdayEvent()
        ? `center / cover url("/turtles/birthday-bg/${color}.svg")`
        : `#${MUTANT_COLORS[color]}`;

    const defaultFooter = {
        buttonSize,
        disabled: getButtonDisabled({ disabled, withoutLink, onClick }),
        text: getButtonText({
            onSale,
            onFarming,
            claim,
            buttonText,
            t,
        }),
        className: st.whiteButton,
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
                    <MutantCoverContent image={image} title={title} />
                    {overlay}
                </>
            }
            footerEl={footerEl}
            footer={footer || defaultFooter}
            {...{
                secondSection,
            }}
            {...(!withoutLink && { to: href })}
            {...(onClick && { onClick: getOnClick({ claim, onClick: clickHandler }) })}
            isMutant
        >
            <Title as="h3" size="h2" className={st.title}>
                {title}
            </Title>
            <AnimalTags data={tagsParams} className={st.tags} />
            <Achievements
                className={st.achievements}
                itemClassName={st.achievement}
                items={params.achievements}
                animalType={AnimalType.MUTANTS}
            />
            {children}
        </Component>
    );
};

export default Mutant;
