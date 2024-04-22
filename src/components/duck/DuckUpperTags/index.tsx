import React, { FC } from 'react';
import cn from 'classnames';
import { useTranslation } from 'react-i18next';

import { TUpperTagsData } from '$/types/ui/tags';
import Tag, { IProps as UpperTagProps } from '$/components/common/Tag';

import st from './DuckUpperTags.module.scss';
import getUpperTags from './config';

interface IProps {
    className?: string;
    tagClassName?: string;
    data: TUpperTagsData;
    size?: UpperTagProps['size'];
}

const DuckUpperTags: FC<IProps> = ({ className, data, size = 'small', tagClassName }) => {
    const { t } = useTranslation();
    return (
        <div className={cn(st.tags, className)}>
            {getUpperTags({ ...data, t }).map(({ isRender, content, id, mod, tooltipText, theme }) => {
                if (!isRender) {
                    return null;
                }
                return (
                    <Tag
                        key={id}
                        id={id}
                        className={cn(st.tag, mod, tagClassName)}
                        theme={theme}
                        size={size}
                        tooltipText={tooltipText}
                    >
                        {content}
                    </Tag>
                );
            })}
        </div>
    );
};

export default DuckUpperTags;
