import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';

import { generatePath } from 'react-router';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';
import { ROUTES } from '$/constants';
import { useTranslation } from 'react-i18next';
import { PortfolioTabs } from '../../utils/types';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

type Props = {
    data: any[] | undefined;
    isError: boolean;
    currentRoute: string;
};

const TabEmptyData = ({ data, isError, currentRoute }: Props): JSX.Element => {
    const { t } = useTranslation();
    const nftType = `portfolio.tabs.${currentRoute.replace('-', '_')}`;
    const title = t(`portfolio.no_tab_amount`, { data: t(nftType).toLowerCase().replaceAll('!', '') });
    const allowedRoutes = [...Object.values(AnimalType)];

    if (isError) {
        return (
            <div style={{ textAlign: 'center', padding: '20px' }}>
                <h2 style={{ color: '#FF6347' }}>{t('portfolio.error.title')}</h2>
                <p style={{ color: 'white' }}>{t('portfolio.error.description')}</p>
            </div>
        );
    }

    return (
        <WelcomeContent title={title}>
            {currentRoute === 'items' && (
                <p style={{ color: 'white', marginBottom: '20px' }}>{t('portfolio.empty.buy_items_text')}</p>
            )}
            <WelcomeLink
                href={generatePath(ROUTES.GUIDE)}
                title="portfolio.empty.guide"
                icon={guideIcon}
                color="violet"
            />
            {([...allowedRoutes, PortfolioTabs.ITEM] as string[]).includes(singularize(currentRoute).toUpperCase()) && (
                <WelcomeLink
                    href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                    title={'portfolio.empty.buy'}
                    icon={marketplaceIcon}
                    color="pink"
                    params={{ nft: singularize(t(nftType)) }}
                />
            )}

            {allowedRoutes.includes(singularize(currentRoute).toUpperCase() as AnimalType) && (
                <WelcomeLink href={ROUTES.HATCH_DUCK} title="portfolio.empty.hatch" icon={eggsIcon} color="yellow" />
            )}
        </WelcomeContent>
    );
};

export default TabEmptyData;
