import { FC } from 'react';
import cn from 'classnames';

import st from './PreviewCard.module.scss';

interface Props {
    background: string;
    img: string;
    title: string;
    meta: string;
    className?: string;
}

const PreviewCard: FC<Props> = ({ background, img, title, meta, className }) => (
    <div style={{ background }} className={cn(st.card, className)}>
        <img className={st.img} src={img} alt="" />

        <div className={st.content}>
            <p className={st.title}>{title}</p>

            <p className={st.meta}>{meta}</p>
        </div>
    </div>
);

export default PreviewCard;
