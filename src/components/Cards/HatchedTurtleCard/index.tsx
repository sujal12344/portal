import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import Swal from '$/components/Swal';

import { Card } from '../Card';
import st from './HatchedTurtleCard.module.scss';
import { capitalize, singularize } from '$shared/utils';

interface IProps {
    turtleClaimedSwalOptions;
    className?: string;
    imgClassName?: string;
    onClick: () => void;
}

const turtleShadow = '/svg/turtles/turtle-shadow.svg';

const HatchedTurtleCard: FC<IProps> = ({ turtleClaimedSwalOptions, onClick, className, imgClassName }) => {
    const { t } = useTranslation();
    const capitalizedAnimalType = capitalize(singularize(t(`animals.turtle`, { ns: 'translations' })));
    return (
        <>
            <Card
                isAuth
                className={cn(st.card, className)}
                cover={<img src={turtleShadow} alt="Hatched turtle" className={cn(st.img, imgClassName)} />}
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

            {turtleClaimedSwalOptions && <Swal options={turtleClaimedSwalOptions} />}
        </>
    );
};

export default HatchedTurtleCard;
