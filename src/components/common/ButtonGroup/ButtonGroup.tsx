import cn from 'classnames';

import type { ButtonGroupPropsInterface } from './interface';

import './ButtonGroup.scss';

const ButtonGroup = ({
    buttons,
    selectBtn,
    roundMode,
    maxWidth = 'unset',
    type = 'radio',
}: ButtonGroupPropsInterface): JSX.Element => (
    <div className={cn(['btn-group', 'btn-group-toggle', roundMode && 'btn-group-round'])} data-toggle="buttons">
        {buttons.map((btn) => (
            <label
                style={{ maxWidth }}
                className={cn([
                    'btn',
                    'btn-secondary',
                    btn.checked ? 'xmas-bg-light' : 'xmas-bg-dark',
                    roundMode && 'btn-round',
                ])}
                key={btn.id}
            >
                <input type={type} checked={btn.checked} onChange={() => selectBtn(btn.id)} /> {btn.text}
            </label>
        ))}
    </div>
);

export default ButtonGroup;
