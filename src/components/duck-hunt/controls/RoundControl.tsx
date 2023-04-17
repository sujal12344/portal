import React, { ComponentType, ReactNode } from 'react';
import cn from 'classnames';

import Text from '$/components/common/Text';

import st from './RoundControl.module.scss';

interface Props {
    icon: ReactNode;
    ImageWrapperComponent: ComponentType<{ className: string; children: ReactNode }>;
    textColor?: 'grayWhite' | 'yellow';
    disabled?: boolean;
    title?: ReactNode;
}

const RoundControl = ({ icon, ImageWrapperComponent, textColor = 'yellow', disabled, title }: Props): JSX.Element => (
    <div className={cn(st.avatarBlock, { [st.disabled]: disabled })}>
        <ImageWrapperComponent className={st.avatar}>{icon}</ImageWrapperComponent>
        {title && (
            <Text as="p" color={textColor} size="xs">
                {title}
            </Text>
        )}
    </div>
);

export default RoundControl;
