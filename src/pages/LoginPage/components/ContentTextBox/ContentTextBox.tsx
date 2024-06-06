import React from 'react';
import { Trans } from 'react-i18next';

import './ContentTextBox.scss';

type Props = {
    img: string | null;
    text: string | null;
};

const ContentTextBox = (props: Props): JSX.Element => (
    <>
        {props.img && <img src={props.img} className="text-box__img" alt="text-box" />}
        {props.text && (
            <div className="text-box__text">
                <Trans i18nKey={props.text} />
            </div>
        )}
    </>
);

export default ContentTextBox;
