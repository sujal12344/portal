import React, { useMemo } from 'react';
import { Trans } from 'react-i18next';

import Tag from '$/components/common/Tag';
import peteService from '$/services/api/pete';

import usePageData from '../hooks/usePageData';
import classes from './tag.module.css';

const Tags = (): JSX.Element => {
    const { pete: item } = usePageData();
    const tags = useMemo(() => peteService.getPeteTags(item), [item]);

    return (
        <div className={classes.tagsWrapper}>
            {tags.map((tag) => (
                <Tag key={tag} theme="yellow" size="medium">
                    <Trans i18nKey={`artefact.${tag}`} />
                </Tag>
            ))}
        </div>
    );
};

export default Tags;
