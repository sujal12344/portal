import React, { FC, ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { IMutantDetails } from '$shared/types';
import { isBirthdayEvent } from '$shared/domain/events';
import { MUTANT_COLORS } from '$shared/constants/mutants';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import Title from '$/components/common/Title';
import { Props as ButtonProps } from '$/components/common/Button';
import { EMutantTabs, TMutantCardFooter } from '$/types/mutant';
import useMutantParams from '$/hooks/mutant/useMutantParams';
import MutantTags from '$/components/Cards/Mutant/MutantTags';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';

import { Card, CardTemplate } from '../Card';
import { getButtonDisabled, getButtonText, getOnClick } from './config';
import st from './Mutant.module.scss';
import MutantCoverContent from './MutantCoverContent';

export interface IProps {
    isAuth?: boolean;
    disabled?: boolean;
    withoutGeneration?: boolean;
    withoutLink?: boolean;
    withoutAuth?: boolean;
    buttonText?: ReactNode;
    buttonSize?: ButtonProps['size'];
    overlay?: ReactNode;
    params: IMutantDetails;
    onClick?: (params: IMutantDetails) => Promise<void>;
    className?: string;
    to?: string;
    secondSection?: ReactNode;
    secondSectionClassName?: string;
    imageClassName?: string;
    footer?: TMutantCardFooter;
    footerEl?: ReactNode;
    canBreed?: boolean;
}
function claimHandler(status, farmingData) {
    if (status.onMutarium && farmingData) {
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
        params: { name, status, assetDetails, issueNumber, farmingPower, rarity, farmingData },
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
        mutantInfo,
        generationName,
        generationNumber,
    } = useMutantParams(params, { cacheTs }) || {};

    const href = to || getUrl(ROUTES.MUTANT, { nftId: assetDetails?.assetId, tab: EMutantTabs.MAIN });
    const { name: title, image } = mutantInfo || {};
    const assetId = assetDetails.assetId;
    const tagsParams = {
        assetId,
        bgColor,
        mutantNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        issueNumber,
        farmingPower: farmingPower !== undefined ? farmingPower : 0,
        farmingColor: getFPColor(farmingPower),
        withoutGeneration,
        rarity,
        rarityColor: getRarityColor(rarity),
        description: assetDetails.description,
    };

    const claim = claimHandler(status, farmingData);

    const clickHandler = useEffectiveCallback(async () => {
        await onClick?.(params);
        setCacheTs(Date.now());
    });
    const Component = withoutAuth ? CardTemplate : Card;
    const bg = isBirthdayEvent()
        ? `center / cover url("/turtles/birthday-bg/${color}.svg")`
        : `#${MUTANT_COLORS[color]}`;
    const onFarming = status?.onMutarium ? status.onMutarium : false;
    const onSale = status?.onSale ? status.onSale : false;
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
            <MutantTags data={tagsParams} className={st.tags} />
            {children}
        </Component>
    );
};

export default Mutant;
