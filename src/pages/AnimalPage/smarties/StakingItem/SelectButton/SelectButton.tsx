import cn from 'classnames';
import React, { useContext } from 'react';

import { StakingItemContext } from '$/hooks/items/UseStakingItem';

import st from './selectButton.module.scss';

interface SelectedButtonProps {
    value: string;
    selectedValue: string | null;
    children?: React.ReactNode;
    handleButtonClick: (value: string) => void;
}

const SelectedButton: React.FC<SelectedButtonProps> = ({ children, value, selectedValue, handleButtonClick }) => {
    const { changeStakingItemColorLetter } = useContext(StakingItemContext);
    const isButtonSelected = value === selectedValue;

    const handleClick = () => {
        handleButtonClick(value);
        changeStakingItemColorLetter(value);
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
