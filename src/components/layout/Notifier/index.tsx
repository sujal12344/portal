import React, { FC, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Trans } from 'react-i18next';
import domAlign from 'dom-align';
import useOnclickOutside from 'react-cool-onclickoutside';
import { useRecoilState } from 'recoil';
import cn from 'classnames';

import icoBell from '$/assets/sprite/bell.svg';
import { NewsCard, NewsCardsContainer } from '$/components/Cards';
import Title from '$/components/common/Title';
import Icon from '$/components/common/Icon';
import { useUnseenAnnouncements } from '$/hooks/announcements';

import SETTINGS from './config';
import { notifierOpenAtom } from './state';
import st from './Notifier.module.scss';

interface Props {
    className?: string;
}

const Notifier: FC<Props> = ({ className }) => {
    const listRef = useRef<HTMLDivElement>(null);
    const parentRef = useRef<HTMLDivElement>(null);
    const { data: unseenNews = [] } = useUnseenAnnouncements();

    const unreadCount = unseenNews.length;
    const [isOpen, setOpen] = useRecoilState(notifierOpenAtom);
    const ref = useOnclickOutside(() => setOpen(false));
    const scrolledContainerRef = useRef<HTMLDivElement>(null);

    const handleToggle = () => {
        setOpen((value) => !value);
    };

    useEffect(() => {
        if (isOpen) {
            domAlign(listRef.current, parentRef.current, SETTINGS);
            scrolledContainerRef.current?.scrollTo(0, 0);
        }
    }, [isOpen]);

    const renderMenu = () => {
        const menu = (
            <section className={cn(st.container, { [st.isOpen]: isOpen })} ref={listRef}>
                <div ref={ref}>
                    <Title className={st.title} as="p" size="h3">
                        <Trans i18nKey="news.allUpdates" />
                    </Title>

                    <div className={st.newsWrapper} ref={scrolledContainerRef}>
                        <NewsCardsContainer isColumn>
                            {unseenNews.map((card) => (
                                <NewsCard canObserve={isOpen} isColumn key={card.id} {...card} />
                            ))}
                        </NewsCardsContainer>
                    </div>
                </div>
            </section>
        );

        if (isOpen) {
            return createPortal(menu, document.body);
        }
    };

    return (
        <div className={cn(st.wrapper, className)} ref={parentRef}>
            <button
                type="button"
                className={cn(st.bell, { [st.active]: isOpen }, 'header-actions-item-event')}
                onClick={handleToggle}
                ref={ref}
            >
                <Icon size="middle" item={icoBell} />

                {Boolean(unreadCount) && <span className={st.unreadCount}>{unreadCount}</span>}
            </button>

            {renderMenu()}
        </div>
    );
};

export default Notifier;
