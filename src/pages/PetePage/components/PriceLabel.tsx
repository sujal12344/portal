import React, { ReactNode } from 'react';

interface Props {
    label: ReactNode;
    children: ReactNode;
}

const PriceLabel = ({ label, children }: Props): JSX.Element => (
    <div className="price-card__texts-container">
        <div className="price-card__capture">{label}</div>
        <div className="price-card__price">{children}</div>
    </div>
);

export default PriceLabel;
