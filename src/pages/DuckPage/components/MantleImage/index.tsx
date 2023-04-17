import React, { FC } from 'react';
import cn from 'classnames';

import imgMantle from '$/assets/svg/mantle.svg';

import st from './MantleImage.module.scss';

interface IProps {
    className?: string;
    mantleClassName?: string;
    backgroundColor?: string;
}

const MantleImage: FC<IProps> = ({ className, backgroundColor, mantleClassName }) => (
    <span className={cn(st.mantleImageContainer, className)} style={{ backgroundColor }}>
        <img src={imgMantle} alt="" className={cn(st.mantleImage, mantleClassName)} />
    </span>
);

export default MantleImage;
