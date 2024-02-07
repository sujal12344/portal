import React, { FC, useCallback } from 'react';
import { WithTranslation, withTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { copyToClipboard, showSuccessMessage } from '$/services/utils';
import Button from '$/components/common/Button';
import StatsBar from '$/components/common/StatsBar';
import StatsBarItem from '$/components/common/StatsBarItem';
import UserReferenceTable from '$/components/UserReferenceTable';

import { usePageData, useReferrerData } from './hooks';
import st from './Referrals.module.scss';

const ReferralsPage: FC<WithTranslation> = ({ t }) => {
    const { address } = useParams<Record<string, string>>();
    const items = usePageData();
    const referrals = useReferrerData(address);

    const copyReferralLink = (e) => {
        e.preventDefault();
        copyToClipboard(`${window.location.origin}/${address}`);
        showSuccessMessage(t, 'referral.link_copied');
        return false;
    };

    const getItems = useCallback(
        () =>
            items.map(({ title, value, icon }) => (
                <StatsBarItem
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
            <div className={st.content}>
                <p className={st.text}>{t('referrals.title')}</p>

                <Button fluid className={st.button} onClick={copyReferralLink}>
                    {t('referrals.copy_link')}
                </Button>
            </div>

            <StatsBar className={st.stats}>{getItems()}</StatsBar>

            <UserReferenceTable references={referrals} />
        </div>
    );
};

export default withTranslation()(ReferralsPage);
