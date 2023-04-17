import cn from 'classnames';
import { useTranslation } from 'react-i18next';

import type { Primitive } from '$shared/types';

import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import TabButton from './TabButton';
import st from './TabsMenu.module.scss';

interface IProps<S extends Primitive> {
    withoutScrollOnMobile?: boolean;
    className?: string;
    contentClassName?: string;
    tabClassName?: string;
    current?: S;
    items: ReadonlyArray<{
        slug: S;
        title: string;
        to?: string;
    }>;
    onChange?: (slug: S) => void;
}

const TabsMenu = <S extends Primitive>(props: IProps<S>): JSX.Element | null => {
    const { withoutScrollOnMobile, className = '', tabClassName, contentClassName, current, items, onChange } = props;

    const { t } = useTranslation();

    if (!items.length) {
        return null;
    }

    const tabs = (
        <div className={cn(st.tabs, { [className]: withoutScrollOnMobile })}>
            {items.map(({ slug, title, to }) => (
                <TabButton
                    isCurrent={current === slug}
                    key={slug.toString()}
                    className={tabClassName}
                    slug={slug}
                    title={t(title)}
                    to={to}
                    onChange={onChange}
                />
            ))}
        </div>
    );

    if (withoutScrollOnMobile) {
        return tabs;
    }

    return (
        <MobileScrollerContainer className={cn(st.container, className)} contentClassName={contentClassName}>
            {tabs}
        </MobileScrollerContainer>
    );
};

export default TabsMenu;
