import cn from 'classnames';
import { FC, ReactNode } from 'react';

import Title from '$/components/common/Title';

import st from './BuyoutButton.module.scss';

interface IProps {
    leftText?: boolean;
    centerText?: boolean;
    topText?: string | ReactNode;
    topTextClassName?: string;
    titleClassName?: string;
    bottomTextClassName?: string;
    bottomText?: string | ReactNode;
}

const BuyoutButton: FC<IProps> = ({
    leftText,
    centerText,
    children,
    topText,
    topTextClassName,
    bottomText,
    bottomTextClassName,
    titleClassName,
}) => (
    <span className={cn(st.content, { [st.leftText]: leftText, [st.centerText]: centerText })}>
        {topText && <span className={cn(st.topText, topTextClassName)}>{topText}</span>}

        <div>
            <Title as="span" size="h3" className={cn(st.title, titleClassName)}>
                {children}
                {bottomText && <span className={cn(st.bottomText, bottomTextClassName)}>{bottomText}</span>}
            </Title>
        </div>
    </span>
);

export default BuyoutButton;
