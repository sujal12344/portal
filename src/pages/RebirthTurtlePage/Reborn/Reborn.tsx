import React from 'react';

import './Reborn.scss';

export interface Props {
    title: string;
    subText: string;
    img: string;
    imgBg?: string;
    duckName: string;
    genotype: string;
}

const Reborn = (props: Props): JSX.Element => (
    <div className="app-modal reborn-modal">
        <div className="reborn-modal__title">{props.title}</div>
        <div className="reborn-modal__sub-text">{props.subText}</div>
        {props.img && (
            <img
                alt="reborn-modal"
                src={props.img}
                style={{ backgroundColor: props.imgBg }}
                className="reborn-modal__img"
            />
        )}
        <div className="reborn-modal__name">{props.duckName}</div>
        {props.genotype && <div className="reborn-modal__genotype">{props.genotype}</div>}
    </div>
);

export default Reborn;
