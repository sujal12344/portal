import { useEffect } from 'react';

import useEffectiveCallback from '../useEffectiveCallback';

export const useHideChatbot = (): void => {
    const getElement = useEffectiveCallback(
        () => (document.getElementsByTagName('chat-widget') as HTMLCollectionOf<HTMLElement>)[0],
    );

    const hide = useEffectiveCallback(() => {
        const chatbot = getElement();
        if (chatbot) {
            chatbot.style.display = 'none';
        }
    });

    const show = useEffectiveCallback(() => {
        const chatbot = getElement();
        if (chatbot) {
            chatbot.style.display = 'initial';
        }
    });

    useEffect(() => {
        hide();
        return () => show();
    }, [hide, show]);
};

export default useHideChatbot;
