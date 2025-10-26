import cn from 'classnames';
import { FC } from 'react';

import st from './MantleImage.module.scss';

interface IProps {
    className?: string;
    mantleClassName?: string;
    backgroundColor?: string;
}

const imgMantle = '/svg/mantle.svg';
const MantleImage: FC<IProps> = ({ className, backgroundColor, mantleClassName }) => (
    <span className={cn(st.mantleImageContainer, className)} style={{ backgroundColor }}>
        <img src={imgMantle} alt="" className={cn(st.mantleImage, mantleClassName)} />
    </span>
);

export default MantleImage;
