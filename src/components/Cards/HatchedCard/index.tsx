import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import Swal from '$/components/Swal';

import { Card } from '../Card';
import st from './HatchedCard.module.scss';
import { capitalize, singularize } from '$shared/utils';

interface IProps {
    duckClaimedSwalOptions;
    className?: string;
    imgClassName?: string;
    onClick: () => void;
}

const HatchedCard: FC<IProps> = ({ duckClaimedSwalOptions, onClick, className, imgClassName }) => {
    const { t } = useTranslation();
    const capitalizedAnimalType = capitalize(singularize(t(`animals.duck`, { ns: 'translations' }))); //hard coded to 'duck' in future need to make it dynamic for other animals classes
    return (
        <>
            <Card
                isAuth
                className={cn(st.card, className)}
                cover={<img src="/ducks/hatched.svg" alt="Hatched duck" className={cn(st.img, imgClassName)} />}
                footer={{
                    text: (
                        <Trans
                            ns="IncubatorComponent"
                            i18nKey="claim.claim_btn_ready"
                            values={{ animalType: capitalizedAnimalType }}
                        />
                    ),
                    className: st.footer,
                    buttonClassName: st.btn,
                }}
                onClick={onClick}
            />

            {duckClaimedSwalOptions && <Swal options={duckClaimedSwalOptions} />}
        </>
    );
};

export default HatchedCard;
