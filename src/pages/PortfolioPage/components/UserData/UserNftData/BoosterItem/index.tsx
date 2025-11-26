import { useTranslation } from 'react-i18next';

import Tooltip from '$/components/common/Tooltip';

import st from './BoosterItem.module.scss';

type IBoosterItemProps = {
    className?: string;
    tooltipText: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tooltipValues?: string | number | Record<string, any>;
    title: string;
    icon: string;
};

const BoosterItem = ({ className, tooltipText, tooltipValues, title, icon }: IBoosterItemProps) => {
    const { t } = useTranslation(['ArtefactsTypes', 'PortfolioPage'], { nsMode: 'fallback' });

    const target = (
        <div className={st.content}>
            <img className={st.icon} src={icon} alt="Stats" />
            <span className={`${st.text} xmas-color-white`}>{t(title)}</span>
        </div>
    );

    return (
        <Tooltip position="bottom" target={target} className={className}>
            {t(tooltipText, tooltipValues)}
        </Tooltip>
    );
};
export default BoosterItem;
