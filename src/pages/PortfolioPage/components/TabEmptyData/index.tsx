import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';

import { generatePath } from 'react-router';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';
import { IMAGES_SERVICE_URL, ROUTES } from '$/constants';
import { useTranslation } from 'react-i18next';
import { PortfolioTabs } from '../../utils/types';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';
import useCheckUserQuestProgress from '$/pages/OnboardingPage/smarties/QuestSlide/hooks/useCheckUserQuestProgress';
import useAuth from '$/hooks/useAuth';

type Props = {
    isError: boolean;
    currentRoute: string;
};

const TabEmptyData = ({ isError, currentRoute }: Props): JSX.Element => {
    const { t } = useTranslation('PortfolioPage');
    const { userAddress } = useAuth();
    const { data: questDataRes = [] } = useCheckUserQuestProgress(userAddress, '');
    const nftType = `tabs.${currentRoute.replace('-', '_')}`;
    const title = t(`no_tab_amount`, { data: t(nftType).toLowerCase().replaceAll('!', '') });
    const allowedRoutes = [...Object.values(AnimalType)];
    const zeusJackpotDuck = `${IMAGES_SERVICE_URL}/api/images/DUCK-WWWWZEUS-JU.svg`;

    if (isError) {
        return (
            <div style={{ textAlign: 'center', padding: '20px' }}>
                <h2 style={{ color: '#FF6347' }}>{t('error.title')}</h2>
                <p style={{ color: 'white' }}>{t('error.description')}</p>
            </div>
        );
    }

    return (
        <WelcomeContent title={title}>
            {currentRoute === 'items' && (
                <p style={{ color: 'white', marginBottom: '20px' }}>{t('empty.buy_items_text')}</p>
            )}
            {questDataRes?.length < 9 && (
                <WelcomeLink
                    href={generatePath(ROUTES.ONBOARDING)}
                    title="empty.onboarding"
                    icon={zeusJackpotDuck}
                    color="green"
                    ns="PortfolioPage"
                />
            )}
            <WelcomeLink
                href={generatePath(ROUTES.GUIDE)}
                title="empty.guide"
                ns="PortfolioPage"
                icon={guideIcon}
                color="violet"
            />
            {([...allowedRoutes, PortfolioTabs.ITEM] as string[]).includes(singularize(currentRoute).toUpperCase()) && (
                <WelcomeLink
                    href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                    title={'empty.buy'}
                    icon={marketplaceIcon}
                    color="pink"
                    ns="PortfolioPage"
                    params={{ nft: singularize(t(nftType)) }}
                />
            )}

            {allowedRoutes.includes(singularize(currentRoute).toUpperCase() as AnimalType) && (
                <WelcomeLink
                    href={ROUTES.HATCH_DUCK}
                    title="empty.hatch"
                    icon={eggsIcon}
                    color="yellow"
                    ns="PortfolioPage"
                    params={{ nft: singularize(t(nftType)) }}
                />
            )}
        </WelcomeContent>
    );
};

export default TabEmptyData;
