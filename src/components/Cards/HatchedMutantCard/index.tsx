import React, { FC } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import Swal from '$/components/Swal';
import mutantBreedingIcon from '$/assets/svg/mutantBreedingIcon.svg';

import { Card } from '../Card';
import st from './HatchedMutantCard.module.scss';

interface IProps {
    mutantClaimedSwalOptions;
    className?: string;
    imgClassName?: string;
    onClick: () => void;
}

const HatchedMutantCard: FC<IProps> = ({ mutantClaimedSwalOptions, onClick, className, imgClassName }) => (
    <>
        <Card
            isAuth
            className={cn(st.card, className)}
            cover={<img src={mutantBreedingIcon} alt="Hatched mutant" className={cn(st.img, imgClassName)} />}
            footer={{
                text: <Trans i18nKey="mutant_incubator.claim.claim_btn_ready" />,
                className: st.footer,
                buttonClassName: st.btn,
            }}
            onClick={onClick}
        />

        {mutantClaimedSwalOptions && <Swal options={mutantClaimedSwalOptions} />}
    </>
);

export default HatchedMutantCard;
