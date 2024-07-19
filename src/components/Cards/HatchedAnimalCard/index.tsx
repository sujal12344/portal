import React, { FC } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import Swal from '$/components/Swal';
import icoTooltip from '$/assets/sprite/tooltip.svg';
import Icon from '$/components/common/Icon';

import { Card } from '../Card';
import st from './HatchedAnimalCard.module.scss';

interface IProps {
    animalClaimedSwalOptions;
    className?: string;
    imgClassName?: string;
    onClick: () => void;
    animalType: string;
}

const HatchedAnimalCard: FC<IProps> = ({ animalClaimedSwalOptions, onClick, className, imgClassName, animalType }) => (
    <>
        <Card
            isAuth
            className={cn(st.card, className)}
            cover={<Icon className={cn(st.img, imgClassName)} item={icoTooltip} />}
            footer={{
                text: <Trans i18nKey={`${animalType}_incubator.claim.claim_btn_ready`} />,
                className: st.footer,
                buttonClassName: st.btn,
            }}
            onClick={onClick}
        />

        {animalClaimedSwalOptions && <Swal options={animalClaimedSwalOptions} />}
    </>
);

export default HatchedAnimalCard;
