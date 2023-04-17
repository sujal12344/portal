import { VFC, MouseEvent, useCallback } from 'react';
import { Trans } from 'react-i18next';
import { generatePath } from 'react-router-dom';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';

import ExpectationText from '../../components/ExpectationText';
import st from './ExpectationView.module.scss';

interface Props {
    onInactivate?: () => void;
    showMessageAboutDepositsPage?: boolean;
    depositTimeStart: number;
}

const ExpectationView: VFC<Props> = ({ depositTimeStart, onInactivate, showMessageAboutDepositsPage }) => {
    const handleOpenIntercom = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        globalThis.Intercom?.('show');
    }, []);

    return (
        <>
            <Text as="p" className={st.title} size="xl" color="white">
                <ExpectationText timerClassName={st.timer} depositTimeStart={depositTimeStart} />
            </Text>

            <Text as="p" className={st.text} color="white">
                <Trans
                    i18nKey="buy_egg.steps.expectation.text.0"
                    components={{ grayWhite: <Text color="grayWhite" /> }}
                />

                <ExternalLink href="" className={st.link} onClick={handleOpenIntercom}>
                    <Trans i18nKey="buy_egg.steps.expectation.links.contact.title" />
                </ExternalLink>
            </Text>

            {showMessageAboutDepositsPage && (
                <Text as="p" className={st.text} color="white">
                    <Trans i18nKey="buy_egg.steps.expectation.text.for_only_small_screens.0" />
                    <ExternalLink
                        className={st.magenta}
                        href={generatePath(ROUTES.BUY_EGG_DEPOSIT, { id: depositTimeStart })}
                    >
                        <Trans i18nKey="buy_egg.steps.expectation.links.page.title" />
                    </ExternalLink>
                    <Trans i18nKey="buy_egg.steps.expectation.text.for_only_small_screens.1" />
                </Text>
            )}

            <Text as="p" className={st.text} color="white">
                <Trans i18nKey="buy_egg.steps.expectation.text.1" />
            </Text>

            <Button fluid className={st.button} size="big" onClick={onInactivate}>
                <Trans i18nKey="buy_egg.steps.expectation.button" />
            </Button>
        </>
    );
};

export default ExpectationView;
