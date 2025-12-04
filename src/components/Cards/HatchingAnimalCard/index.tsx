import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import Swal from '$/components/Swal';
import Title from '$/components/common/Title';

import { Card } from '../Card';
import st from './HatchingAnimalCard.module.scss';
import { capitalize, singularize } from '$shared/utils';

interface IProps {
    secondsRemaining: number;
    animalClaimedSwalOptions?;
    className?: string;
    imgClassName?: string;
    animalType: string;
}

const HatchingAnimalCard: FC<IProps> = ({
    secondsRemaining,
    animalClaimedSwalOptions,
    className,
    imgClassName,
    animalType,
}) => {
    const { t } = useTranslation();
    const capitalizedAnimalType = capitalize(singularize(t(`animals.${animalType}`, { ns: 'translations' })));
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
                            i18nKey={'claim.claim_btn_in_progress'}
                            values={{ animalType: capitalizedAnimalType }}
                        />
                    ),
                    className: st.footer,
                    buttonClassName: st.btn,
                }}
            />

            {animalClaimedSwalOptions && <Swal options={animalClaimedSwalOptions} />}
        </>
    );
};

export default HatchingAnimalCard;
