import { useTranslation } from 'react-i18next';

import Button, { ButtonColor } from '$/components/common/Button';

import st from './WelcomeView.module.scss';
import cn from 'classnames';

interface Props {
    href: string;
    title: string;
    icon: string;
    color?: ButtonColor;
    external?: boolean;
    params?: Record<string, string | number>;
    className?: string;
}

const WelcomeLink = ({ title, color, icon, href, external, params, className }: Props): JSX.Element => {
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });

    return (
        <Button
            fluid
            external={external}
            href={href}
            className={cn(st.link, className)}
            size="biggest"
            type="icon-rounded"
            color={color}
            startIcon={<img src={icon} alt={t(title)} />}
        >
            {t(title, params)}
        </Button>
    );
};

export default WelcomeLink;
