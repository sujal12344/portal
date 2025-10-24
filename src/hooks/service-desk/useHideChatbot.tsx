import { useEffect } from 'react';

const useHideChatbot = (): void => {
    useEffect(() => {
        const hideChat = () => {
            if (window.Tawk_API && typeof window.Tawk_API.hideWidget === 'function') {
                try {
                    window.Tawk_API.hideWidget();
                    return true;
                } catch (error) {
                    console.warn('Tawk_API.hideWidget() failed:', error);
                }
            }

            const selectors = [
                'iframe[title*="chat"]',
                '.tawk-chat-container',
                '#tawk-chat-container',
                '[class*="tawk"]',
                '[id*="tawk"]',
                '.tawk-min-container',
                '.tawk-max-container',
                '.tawk-button',
            ];
            for (const selector of selectors) {
                const element = document.querySelector<HTMLElement>(selector);
                if (element) {
                    element.style.display = 'none';
                    return true;
                }
            }
            return false;
        };

        const showChat = () => {
            if (window.Tawk_API && typeof window.Tawk_API.showWidget === 'function') {
                try {
                    window.Tawk_API.showWidget();
                    return true;
                } catch (error) {
                    console.warn('Tawk_API.showWidget() failed:', error);
                }
            }

            const selectors = [
                'iframe[title*="chat"]',
                '.tawk-chat-container',
                '#tawk-chat-container',
                '[class*="tawk"]',
                '[id*="tawk"]',
                '.tawk-min-container',
                '.tawk-max-container',
                '.tawk-button',
            ];
            for (const selector of selectors) {
                const element = document.querySelector<HTMLElement>(selector);
                if (element) {
                    element.style.display = 'block';
                    return true;
                }
            }
            return false;
        };

        hideChat();

        return () => {
            showChat();
        };
    }, []);
};

export default useHideChatbot;
