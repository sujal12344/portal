import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { Card } from '../Card';
import st from './HatchedCard.module.scss';

const turtleShadow = '/svg/turtles/turtle-shadow.svg';
const canineShadow = '/svg/canine-shadow.svg';
const felineShadow = '/svg/feline-shadow.svg';
const mutantShadow = '/svg/mutant-shadow.svg';
const eagleShadow = '/svg/eagle-shadow.svg';
const bullShadow = '/svg/eagle-shadow.svg';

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
            bulls: bullShadow,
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
            bulls: st.imgBull,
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
