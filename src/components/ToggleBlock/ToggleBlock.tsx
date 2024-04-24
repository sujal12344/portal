import React, { useState } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import './ToggleBlock.scss';

interface IProps {
    size?: 'min' | 'mid' | 'max';
    title: string;
    children: React.ReactNode;
}

const ToggleBlock = (props: IProps): JSX.Element => {
    const [isContentShow, setIsContentShow] = useState(false);
    const toggle = useEffectiveCallback(() => setIsContentShow(!isContentShow));

    return (
        <div className={`toggle-block toggle-block__size-${props.size ? props.size : 'mid'}`}>
            <div
                role="button"
                tabIndex={-1}
                className={`toggle-block__title ${isContentShow ? 'toggle-block__title-open' : ''}`}
                onClick={toggle}
                onKeyPress={toggle}
            >
                <span>{props.title}</span>
                <i className={`fa fa-angle-${isContentShow ? 'up' : 'down'}`} />
            </div>
            <div className={`toggle-block__content toggle-block__content__${isContentShow ? 'show' : 'hide'}`}>
                {props.children}
            </div>
        </div>
    );
};

export default ToggleBlock;
