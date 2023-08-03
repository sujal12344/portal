import React, { useState } from 'react';

import cn from 'classnames/bind';

import st from './selectButton.module.scss';

interface SelectedButtonProps {
    type: string;
    value: string;
    children?: React.ReactNode;
}

const SelectedButton: React.FC<SelectedButtonProps> = ({ children, type, value }) => {
    const [isSelected, setIsSelected] = useState(false);

    const handleButtonClick = () => {
        setIsSelected(!isSelected);
    };
    const cx = cn.bind(st);
    return (
        <button type="button" value="" className={cx(['selectedButton'])} onClick={handleButtonClick}>
            {type}
            {value}
            {children}
        </button>
    );
};

export default SelectedButton;
