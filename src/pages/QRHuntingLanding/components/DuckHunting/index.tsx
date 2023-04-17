import cn from 'classnames';

import commonSt from '../../LandingQrHunt.module.scss';
import duckImg from './assets/duck.svg';
import st from './DuckHunting.module.scss';

const DuckHunting = (): JSX.Element => (
    <section className={cn(commonSt.section, st.section)}>
        <div className={st.message}>
            <h4 className={st.title}>#DuckHunting</h4>

            <p className={st.text}>
                If you want to increase your chances of winning, tag{' '}
                <span className={commonSt.yellow}>@WavesDucks</span> on Twitter and post a photo of you and the duck you
                find using the <span className={st.pink}>#DuckHunting</span>!
            </p>
        </div>

        <img src={duckImg} alt="" />
    </section>
);

export default DuckHunting;
