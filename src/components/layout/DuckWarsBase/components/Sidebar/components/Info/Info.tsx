import cn from 'classnames';
import React, { ReactElement, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import useWindowSize from '$/hooks/useWindowSize';
import Collapsible from '$/components/common/Collapse/Collapse';
import GuideLink from '$/components/layout/DuckWarsBase/components/Sidebar/components/GuideLink/GuideLink';

import { TIPS } from './config';
import st from './Info.module.scss';

const Info = (): ReactElement => {
    const { t } = useTranslation();
    const renderTips = useMemo(
        () => (
            <ul className={st.tipsList}>
                {TIPS.map((item) => (
                    <li key={item} className={st.tipsItem}>
                        {t(item)}
                    </li>
                ))}
            </ul>
        ),
        [t],
    );

    const { width } = useWindowSize();

    const isMobile = width < 1024;
    const isHorizontalMobile = width >= 568 && isMobile;

    return (
        <>
            <section className={cn(st.description, 'text-white')}>
                <div className={st.title}>
                    <h2>{t('duck_wars.choose_farms.title')}</h2>
                    {isHorizontalMobile && <GuideLink />}
                </div>
                <p className={st.content}>{t('duck_wars.choose_farms.content')}</p>
            </section>
            <section className={cn(st.tips, 'text-white')}>
                {isMobile ? (
                    <Collapsible title={<span className={st.tipsTitle}>Tips</span>}>{renderTips}</Collapsible>
                ) : (
                    <>
                        <h3 className={st.tipsTitle}>Tips</h3>
                        {renderTips}
                    </>
                )}
            </section>
            {!isHorizontalMobile && (
                <section className={st.guideLink}>
                    <GuideLink />
                </section>
            )}
        </>
    );
};

export default Info;
