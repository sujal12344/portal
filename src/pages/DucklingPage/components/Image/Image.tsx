import React, { type ReactNode } from 'react';
import { Trans } from 'react-i18next';

import Tags from '$/components/common/Tags';
import Tag from '$/components/common/Tag';

import classes from './Image.module.css';

interface Props {
    tags: ReactNode | ReactNode[];
    pictureUrl: string;
    blacklisted?: boolean;
}

const Image = ({ tags, pictureUrl, blacklisted }: Props): JSX.Element => (
    <div className={classes.imageWrapper}>
        <img className={classes.image} src={pictureUrl} alt="Duckling" />
        <Tags>
            {tags}
            {blacklisted && (
                <Tag size="medium" theme="black">
                    <Trans i18nKey="duckling_page.tags.blacklisted" />
                </Tag>
            )}
        </Tags>
    </div>
);

export default Image;
