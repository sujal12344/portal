import { FC, useCallback } from 'react';
import { WithTranslation, withTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import StatsBarItemReferral from '$/components/common/StatsBarItemReferral';
import styles from '$/components/layout/DuckWarsBase/components/Sidebar/components/GuideLink/GuideLink.module.scss';
import UserReferenceRankingTable from '$/components/UserReferenceRankingTable';
import UserReferenceTable from '$/components/UserReferenceTable';
import { copyToClipboard, showSuccessMessage } from '$/services/utils';

import { usePageData, useReferrerData, useReferrerRanking } from './hooks';
import st from './Referrals.module.scss';

const ReferralsPage: FC<WithTranslation> = ({ t }) => {
    const { address } = useParams<Record<string, string>>();
    const items = usePageData();
    const referrals = useReferrerData(address || '');
    const ranking = useReferrerRanking(address || '');

    const copyReferralLink = (e) => {
        e.preventDefault();
        copyToClipboard(`${window.location.origin}/${address}`);
        showSuccessMessage(t, 'referral.link_copied');
        return false;
    };

    const getItems = useCallback(
        () =>
            items.map(({ title, value, icon }) => (
                <StatsBarItemReferral
                    titleClassName={st.statsTitle}
                    key={title}
                    title={t(title)}
                    value={value}
                    icon={icon ? <img className={st.icon} src={icon} alt="icon" /> : undefined}
                />
            )),
        [items, t],
    );

    return (
        <div className={st.container}>
            <h1 className={st.text}>{t('referrals.title')}</h1>
            <div className={st.group}>
                <Button fluid className={st.button} onClick={copyReferralLink}>
                    {t('referrals.copy_link')}
                </Button>
                <br />
                <ExternalLink className={styles.Link} href={t('referrals.links.guide.href')}>
                    {t('referrals.links.guide.title')}
                </ExternalLink>
            </div>
            <div className={st.stats}>
                <h4 className={st.text}>{t('referrals.egg_title')}</h4>
                {getItems()}
            </div>
            <UserReferenceTable references={referrals} />
            <UserReferenceRankingTable ranking={ranking} />
        </div>
    );
};

export default withTranslation()(ReferralsPage);
