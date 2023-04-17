import cn from 'classnames';

import Title from '$/components/common/Title';
import ExternalLink from '$/components/common/ExternalLink';

import commonSt from '../../LandingQrHunt.module.scss';
import data from './config';
import st from './HowToUse.module.scss';

const HowToUse = (): JSX.Element => (
    <section className={cn(commonSt.section, st.section)}>
        <Title className={cn(commonSt.title, st.title)}>How to use your duck?</Title>

        <div className={st.list}>
            {data.map(({ id, title, text, link, video, className }) => (
                <article key={title} className={cn(st.item, { [st[id]]: true })}>
                    <h3 className={cn(st.itemTitle, className)}>{title}</h3>

                    <p className={st.itemText}>{text}</p>

                    <ExternalLink href={link} className={st.itemText}>
                        Learn more
                    </ExternalLink>

                    {video && (
                        <video controls className={st.video} src={video.link} poster={video.imgSrc}>
                            <track kind="captions" />
                        </video>
                    )}
                </article>
            ))}
        </div>
    </section>
);

export default HowToUse;
