import cn from 'classnames';
import { FC } from 'react';
import { Trans } from 'react-i18next';

import Swal from '$/components/Swal';
import Title from '$/components/common/Title';

import { Card } from '../Card';
import st from './HatchingMutantCard.module.scss';

interface IProps {
    secondsRemaining: number;
    mutantClaimedSwalOptions?;
    className?: string;
    imgClassName?: string;
}

const HatchingMutantCard: FC<IProps> = ({ secondsRemaining, mutantClaimedSwalOptions, className, imgClassName }) => (
    <>
        <Card
            className={cn(st.card, className, 'conic-gradient-event')}
            coverClassName={cn(st.img, imgClassName)}
            cover={
                <Title as="span">
                    {Math.floor(secondsRemaining / 60)}:{String(secondsRemaining % 60).padStart(2, '0')}
                </Title>
            }
            footer={{
                disabled: true,
                text: <Trans i18nKey="mutant_incubator.claim.claim_btn_in_progress" />,
                className: st.footer,
                buttonClassName: st.btn,
            }}
        />

        {mutantClaimedSwalOptions && <Swal options={mutantClaimedSwalOptions} />}
    </>
);

export default HatchingMutantCard;
