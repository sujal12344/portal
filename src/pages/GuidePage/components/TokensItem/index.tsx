import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import GuideEnum from '$/pages/GuidePage/config';
import ExternalLink from '$/components/common/ExternalLink';

import GuideAccordionSummary from '../GuideAccordionSummary';
import st from '../../GuidePage.module.scss';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const TokensItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.TOKENS}
            title={t('guide_page.accordion.tokens.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.tokens.text" />

            <div className={st.links}>
                <ExternalLink href={t('guide_page.accordion.tokens.links.get_or_exchange_tokens.link')}>
                    <Trans i18nKey="guide_page.accordion.tokens.links.get_or_exchange_tokens.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.tokens.links.eggnomics.link')}>
                    <Trans i18nKey="guide_page.accordion.tokens.links.eggnomics.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default TokensItem;
