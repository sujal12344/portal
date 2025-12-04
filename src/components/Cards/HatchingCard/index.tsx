import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import Swal from '$/components/Swal';
import Title from '$/components/common/Title';

import { Card } from '../Card';
import st from './HatchingCard.module.scss';
import { capitalize, singularize } from '$shared/utils/string';

interface IProps {
    secondsRemaining: number;
    duckClaimedSwalOptions?;
    className?: string;
    imgClassName?: string;
}

const HatchingCard: FC<IProps> = ({ secondsRemaining, duckClaimedSwalOptions, className, imgClassName }) => {
    const { t } = useTranslation();
    const capitalizedAnimalType = capitalize(singularize(t(`animals.duck`, { ns: 'translations' }))); //hard coded to 'duck' in future need to make it dynamic for other animals classes
    return (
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
                    text: (
                        <Trans
                            ns="IncubatorComponent"
                            i18nKey="claim.claim_btn_in_progress"
                            values={{ animalType: capitalizedAnimalType }}
                        />
                    ),
                    className: st.footer,
                    buttonClassName: st.btn,
                }}
            />

            {duckClaimedSwalOptions && <Swal options={duckClaimedSwalOptions} />}
        </>
    );
};

export default HatchingCard;
