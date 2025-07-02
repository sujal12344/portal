import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import canineShadow from '$/assets/svg/canine-shadow.svg';
import felineShadow from '$/assets/svg/feline-shadow.svg';
import mutantShadow from '$/assets/svg/mutant-shadow.svg';
import eagleShadow from '$/assets/svg/eagle-shadow.svg';

import { Card } from '../Card';
import st from './HatchedCard.module.scss';

interface IProps {
    className?: string;
    animalType?: string;
}

const HatchedCardPlaceholder: FC<IProps> = ({ className, animalType }) => {
    const { t } = useTranslation(['IncubatorComponent']);
    const getImage = () => {
        const questionMark = '/img/svgIcons/question-mark.svg';
        if (!animalType) return questionMark;
        const imagePathByType = {
            ducks: '/ducks/hatched.svg',
            turtles: turtleShadow,
            felines: felineShadow,
            canines: canineShadow,
            mutants: mutantShadow,
            eagles: eagleShadow,
        };
        return imagePathByType[animalType] || questionMark;
    };
    const getClassNameImg = () => {
        if (!animalType) return st.question_mark;
        const imagePathByType = {
            ducks: st.imgDuck,
            turtles: st.imgTurtle,
            felines: st.imgFeli,
            canines: st.imgCani,
            mutants: st.imgMtnt,
            eagles: st.imgEagl,
        };
        return imagePathByType[animalType] || st.question_mark;
    };

    return (
        <Card
            isAuth
            className={cn(st.card, className, 'hatched-card-placeholder-event')}
            cover={<img src={getImage()} alt="Hatched" className={cn(st.img, getClassNameImg())} />}
            footer={{
                disabled: true,
                text: t('claim.claim_btn_empty'),
                className: st.footer,
                buttonClassName: st.btn,
            }}
        />
    );
};

export default HatchedCardPlaceholder;
