import React from 'react';
// import { useTranslation } from 'react-i18next';
// import cn from 'classnames';

import imgPerch from '$/assets/svg/perch.svg';
import SandImage from '$/assets/svg/beaches/S.svg';
import GrassImage from '$/assets/svg/beaches/G.svg';
import DirtImage from '$/assets/svg/beaches/D.svg';
import RockImage from '$/assets/svg/beaches/R.svg';

const ShowSand = (sandColorLetter: string): JSX.Element => {
    if (sandColorLetter === 'S') {
        return <img src={SandImage} alt="" />;
    }
    if (sandColorLetter === 'G') {
        return <img src={GrassImage} alt="" />;
    }
    if (sandColorLetter === 'D') {
        return <img src={DirtImage} alt="" />;
    }
    if (sandColorLetter === 'R') {
        return <img src={RockImage} alt="" />;
    }
    return <img src={imgPerch} alt="" />;
};

export default ShowSand;
