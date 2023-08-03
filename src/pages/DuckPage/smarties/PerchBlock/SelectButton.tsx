import React, { useState } from 'react';

import cn from 'classnames/bind';

import st from './selectButton.module.scss';

interface SelectedButtonProps {
    value: string;
    selectedValue: string | null;
    children?: React.ReactNode;
    handleButtonClick: (value: string) => void;
}

const SelectedButton: React.FC<SelectedButtonProps> = ({ children, value, selectedValue, handleButtonClick }) => {
    //const [isSelected, setIsSelected] = useState(false);
    const isButtonSelected = value === selectedValue;
    /*const handleButtonClick = () => {
        setIsSelected(!isSelected);
    };*/
    const handleClick = () => {
        handleButtonClick(value);
    };
    const buttonClasses = cn(st['selectedButton'], {
        [st.clicked]: isButtonSelected,
    });
    return (
        <button type="button" value={value} className={buttonClasses} onClick={handleClick}>
            {children}
        </button>
    );
};

export default SelectedButton;
