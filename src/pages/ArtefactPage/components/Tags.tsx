import React, { useMemo } from 'react';
import { Trans } from 'react-i18next';

import artefactService from '$/services/api/artefact';
import Tag from '$/components/common/Tag';

import usePageData from '../hooks/usePageData';
import classes from './artefacts.module.css';

const Tags = (): JSX.Element => {
    const { artefact: item } = usePageData();
    const tags = useMemo(() => artefactService.getArtefactTags(item), [item]);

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
