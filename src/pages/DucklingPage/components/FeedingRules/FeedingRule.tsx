import React from 'react';
import { Trans } from 'react-i18next';

interface Props {
    i18nKey: string;
}

const FeedingRule = ({ i18nKey }: Props): JSX.Element => (
    <li>
        <Trans i18nKey={i18nKey} />
    </li>
);

export default FeedingRule;
