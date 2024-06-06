import React from 'react';

import ContentTextBox from '../ContentTextBox/ContentTextBox';
import './TextBox.scss';

type Props = {
    img: string | null;
    text: string | null;
};

const TextBox = (props: Props): JSX.Element => (
    <div className="text-box">
        <ContentTextBox img={props.img} text={props.text} />
    </div>
);

export default TextBox;
