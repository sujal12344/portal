import { generatePath } from 'react-router';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';
import { WELCOME_ICONS, WELCOME_LINK_COLORS, WELCOME_TRANSLATION_KEYS } from '$/components/WelcomeView/constants';
import { ROUTES } from '$/constants';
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
                <p style={{ color: 'white', marginBottom: '20px' }}>{t(WELCOME_TRANSLATION_KEYS.BUY_ITEMS_TEXT)}</p>
            )}
            {questDataRes?.length < 9 && (
                <WelcomeLink
                    href={generatePath(ROUTES.ONBOARDING)}
                    title={WELCOME_TRANSLATION_KEYS.ONBOARDING}
                    icon={WELCOME_ICONS.ZEUS_JACKPOT_DUCK}
                    color={WELCOME_LINK_COLORS.GREEN}
                />
            )}
            <WelcomeLink
                href={generatePath(ROUTES.GUIDE)}
                title={WELCOME_TRANSLATION_KEYS.GUIDE}
                icon={WELCOME_ICONS.GUIDE}
                color={WELCOME_LINK_COLORS.VIOLET}
            />
            {([...allowedRoutes, PortfolioTabs.ITEM] as string[]).includes(singularize(currentRoute).toUpperCase()) && (
                <WelcomeLink
                    href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                    title={WELCOME_TRANSLATION_KEYS.BUY}
                    icon={WELCOME_ICONS.MARKETPLACE}
                    color={WELCOME_LINK_COLORS.PINK}
                    params={{ nft: singularize(t(nftType)) }}
                />
            )}

            {allowedRoutes.includes(singularize(currentRoute).toUpperCase() as AnimalType) && (
                <WelcomeLink
                    href={ROUTES.HATCH_DUCK}
                    title={WELCOME_TRANSLATION_KEYS.HATCH}
                    icon={WELCOME_ICONS.EGGS}
                    color={WELCOME_LINK_COLORS.YELLOW}
                    params={{ nft: singularize(t(nftType)) }}
                />
            )}
        </WelcomeContent>
    );
};

export default TabEmptyData;
