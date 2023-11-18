import React, { ReactNode } from 'react';
import { Trans } from 'react-i18next';

interface Props {
    i18nKey: string;
    value: ReactNode;
}

const Labeled = ({ i18nKey, value }: Props): JSX.Element => (
    <>
        <div className="send-block__fee-label">
            <Trans i18nKey={i18nKey} />
        </div>
        <div className="send-block__fee-value">{value}</div>
    </>
);

export default Labeled;
