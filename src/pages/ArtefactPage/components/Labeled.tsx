import { ReactNode } from 'react';
import { Trans } from 'react-i18next';

interface Props {
    i18nKey: string;
    value: ReactNode;
    ns?: string;
}

const Labeled = ({ i18nKey, value, ns }: Props): JSX.Element => (
    <>
        <div className="send-block__fee-label">
            <Trans i18nKey={i18nKey} ns={ns} />
        </div>
        <div className="send-block__fee-value">{value}</div>
    </>
);

export default Labeled;
