import cn from 'classnames';

import ExternalLink from '$/components/common/ExternalLink';

import data from './config';
import st from './ExchangesListView.module.scss';

interface Props {
    className?: string;
}

const ExchangesListView = ({ className }: Props): JSX.Element => (
    <div className={cn(st.list, className)}>
        {data.map(({ title, link, imgSrc }) => (
            <ExternalLink key={title} className={`${st.item}  buy-egg-page-list-event`} href={link}>
                <img className={st.img} src={imgSrc} alt={title} />

                {title}
            </ExternalLink>
        ))}
    </div>
);

export default ExchangesListView;
