import React, { useContext } from 'react';

import cn from 'classnames/bind';

import { PerchContext } from '$/hooks/items/UsePerches';

import st from './selectButton.module.scss';

interface SelectedButtonProps {
    value: string;
    selectedValue: string | null;
    children?: React.ReactNode;
    handleButtonClick: (value: string) => void;
}

const SelectedButton: React.FC<SelectedButtonProps> = ({ children, value, selectedValue, handleButtonClick }) => {
    const { changePerchColorLetter } = useContext(PerchContext);
    const isButtonSelected = value === selectedValue;

    const handleClick = () => {
        handleButtonClick(value);
        changePerchColorLetter(value);
    };
    // @ts-ignore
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
