import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import cn from 'classnames';

import { IFarmType } from '$shared/types';

import stripHTMLTag from '$/utils/stripHTMLTag';
import ExternalLink from '$/components/common/ExternalLink';

import st from './Card.module.scss';

interface IProps {
    farm: IFarmType;
}

const CollectiveFarmCard: FC<IProps> = ({ farm }) => {
    const [isHovered, setIsHovered] = useState<boolean>(false);

    const titleCls = cn(st.title, { [st.hovered]: isHovered });

    return (
        // eslint-disable-next-line jsx-a11y/mouse-events-have-key-events
        <div className={st.root} onMouseOver={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
            <Link to={`/portfolio/${farm.contract}`}>
                <div className={st.imageWrapper}>
                    {!isHovered && <img className={st.image} src={farm.cover} alt="Collective farm" />}
                </div>
                {!isHovered && <div className={st.shadow} />}
                <h6 className={titleCls}>
                    {isHovered ? (
                        <ExternalLink className={st.externalLink} href={`/portfolio/${farm.contract}`}>
                            Learn more
                        </ExternalLink>
                    ) : (
                        stripHTMLTag(farm.title)
                    )}
                </h6>
            </Link>
        </div>
    );
};

export default CollectiveFarmCard;
