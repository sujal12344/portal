import React, { FC } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';

import { Card } from '../Card';
import st from './HatchedCard.module.scss';

interface IProps {
    className?: string;
    imgClassName?: string;
    animalType?: string;
}

const HatchedCardPlaceholder: FC<IProps> = ({ className, imgClassName, animalType }) => {
    const getImage = () => {
        const questionMark = '/img/svgIcons/question-mark.svg';
        if (!animalType) return '';
        const imagePathByType = {
            ducks: '/ducks/hatched.svg',
            turtles: turtleShadow,
            felines: questionMark,
            canines: questionMark,
            mutants: questionMark,
        };
        return imagePathByType[animalType];
    };
    const getClassNameImg = () => {
        if (imgClassName) return imgClassName;
        if (!animalType || ['felines', 'canines', 'mutants'].some((animal) => animal === animalType))
            return st.question_mark;
        return '';
    };

    return (
        <Card
            isAuth
            className={cn(st.card, className)}
            cover={<img src={getImage()} alt="Hatched" className={cn(st.img, getClassNameImg())} />}
            footer={{
                disabled: true,
                text: <Trans i18nKey="incubator.claim.claim_btn_empty" />,
                className: st.footer,
                buttonClassName: st.btn,
            }}
        />
    );
};

export default HatchedCardPlaceholder;
