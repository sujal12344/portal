import { ReactNode } from 'react';

const FlagIcon = ({ icon }: { icon: 'en' | 'ru' | 'cn' | 'es' }) => {
    switch (icon) {
        case 'en':
            return (
                <svg
                    width="16"
                    height="12"
                    viewBox="0 0 16 12"
                    style={{ borderRadius: '2px', verticalAlign: 'middle' }}
                >
                    <rect width="16" height="12" fill="#b22234" />
                    <g fill="#fff">
                        <rect y="1" width="16" height="1" />
                        <rect y="3" width="16" height="1" />
                        <rect y="5" width="16" height="1" />
                        <rect y="7" width="16" height="1" />
                        <rect y="9" width="16" height="1" />
                        <rect y="11" width="16" height="1" />
                    </g>
                    <rect width="7" height="7" fill="#3c3b6e" />
                    <g fill="#fff">
                        <circle cx="1" cy="1" r="0.25" />
                        <circle cx="2" cy="2" r="0.25" />
                        <circle cx="3" cy="1" r="0.25" />
                        <circle cx="4" cy="2" r="0.25" />
                        <circle cx="5" cy="1" r="0.25" />
                        <circle cx="6" cy="2" r="0.25" />
                        <circle cx="1" cy="3" r="0.25" />
                        <circle cx="2" cy="4" r="0.25" />
                        <circle cx="3" cy="3" r="0.25" />
                        <circle cx="4" cy="4" r="0.25" />
                        <circle cx="5" cy="3" r="0.25" />
                        <circle cx="6" cy="4" r="0.25" />
                        <circle cx="1" cy="5" r="0.25" />
                        <circle cx="2" cy="6" r="0.25" />
                        <circle cx="3" cy="5" r="0.25" />
                        <circle cx="4" cy="6" r="0.25" />
                        <circle cx="5" cy="5" r="0.25" />
                        <circle cx="6" cy="6" r="0.25" />
                    </g>
                </svg>
            );

        case 'ru':
            return (
                <svg
                    width="16"
                    height="12"
                    viewBox="0 0 16 12"
                    style={{ borderRadius: '2px', verticalAlign: 'middle' }}
                >
                    <rect width="16" height="12" fill="#fff" />
                    <rect y="4" width="16" height="4" fill="#0039a6" />
                    <rect y="8" width="16" height="4" fill="#d52b1e" />
                </svg>
            );

        case 'cn':
            return (
                <svg
                    width="16"
                    height="12"
                    viewBox="0 0 16 12"
                    style={{ borderRadius: '2px', verticalAlign: 'middle' }}
                >
                    <rect width="16" height="12" fill="#de2910" />
                    <polygon
                        points="3,3 3.3,3.9 4.2,3.9 3.45,4.5 3.75,5.4 3,4.9 2.25,5.4 2.55,4.5 1.8,3.9 2.7,3.9"
                        fill="#ffde00"
                    />
                    <circle cx="5" cy="1.8" r="0.25" fill="#ffde00" />
                    <circle cx="5.7" cy="2.7" r="0.25" fill="#ffde00" />
                    <circle cx="5.7" cy="3.7" r="0.25" fill="#ffde00" />
                    <circle cx="5" cy="4.5" r="0.25" fill="#ffde00" />
                </svg>
            );

        case 'es':
            return (
                <svg
                    width="16"
                    height="12"
                    viewBox="0 0 16 12"
                    style={{ borderRadius: '2px', verticalAlign: 'middle' }}
                >
                    <rect width="16" height="12" fill="#aa151b" />
                    <rect y="3" width="16" height="6" fill="#f1bf00" />
                    <rect x="2" y="5" width="2" height="2" fill="#aa151b" rx="0.3" />
                    <rect x="2.5" y="5.5" width="1" height="1" fill="#f1bf00" rx="0.2" />
                </svg>
            );
    }
};

export const AVAILABLE_LANGUAGES: Record<string, { name: string; flag: ReactNode; tag: string }> = {
    en: {
        name: 'English',
        flag: <FlagIcon icon="en" />,
        tag: 'en',
    },
    ru: {
        name: 'Русский',
        flag: <FlagIcon icon="ru" />,
        tag: 'ru',
    },
    // cn: {
    //     name: '中国人',
    //     flag: <FlagIcon icon="cn" />,
    //     tag: 'cn',
    // },
    es: {
        name: 'Español',
        flag: <FlagIcon icon="es" />,
        tag: 'es',
    },
};
