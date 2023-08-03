import React, { useState } from 'react';

import cn from 'classnames/bind';

import st from './selectButton.module.scss';

interface SelectedButtonProps {
    value: string;
    children?: React.ReactNode;
}

const SelectedButton: React.FC<SelectedButtonProps> = ({ children, value }) => {
    const [isSelected, setIsSelected] = useState(false);

    const handleButtonClick = () => {
        setIsSelected(!isSelected);
    };
    const buttonClasses = cn(st['selectedButton'], {
        [st.clicked]: isSelected,
    });
    //const cx = cn.bind(st);
    return (
        <button type="button" value={value} className={buttonClasses} onClick={handleButtonClick}>
            {children}
        </button>
    );
};

export default SelectedButton;
