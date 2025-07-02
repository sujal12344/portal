import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { GuideLinks } from '$shared/utils/links';

import ExternalLink from '$/components/common/ExternalLink';
import GuideEnum from '$/pages/GuidePage/config';

import st from '../../GuidePage.module.scss';
import GuideAccordionSummary from '../GuideAccordionSummary';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const TokensItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation('GuidePage');

    return (
        <GuideAccordionSummary
            id={GuideEnum.TOKENS}
            title={t('accordion.tokens.title')}
            activeId={activeId}
            onClick={onClick}
        >
            {t('accordion.tokens.text')}

            <div className={st.links}>
                <ExternalLink href={GuideLinks.ExchangeTokens_2}>
                    {t('accordion.tokens.links.get_or_exchange_tokens.title')}
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default TokensItem;
