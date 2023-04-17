import React from 'react';
import { Trans } from 'react-i18next';

import './TextBox.scss';

type Props = {
    img: string | null;
    text: string | null;
};

const TextBox = (props: Props): JSX.Element => (
    <div className="text-box">
        {props.img && <img src={props.img} className="text-box__img" alt="text-box" />}
        {props.text && (
            <div className="text-box__text dp-small-text">
                <Trans i18nKey={props.text} />
            </div>
        )}
    </div>
);

export default TextBox;
