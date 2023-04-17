import { FC, memo } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './HeaderBlock.module.css';
import stars from '../../img/stars.svg';
import scribble1 from '../../img/scribble1.svg';
import scribble2 from '../../img/scribble2.svg';
import scribble3 from '../../img/scribble3.svg';
import scribble4 from '../../img/scribble4.svg';
import crazy from '../../img/crazy.svg';

const HeaderBlock: FC<{ buttonText: string }> = ({ buttonText }) => {
    const onBuy = useEffectiveCallback(() => {
        const section = document.querySelector('#tickets');
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });

    return (
        <section className={st.background}>
            <div className={st.content}>
                <h1 className={st.title}>Waves Ducks</h1>
                <h2 className={st.subtitle}>
                    <img className={st.crazy} src={crazy} alt="crazy" /> raffle
                </h2>

                <div className={st.buttonBlock}>
                    <div className={st.scribble2Block}>
                        <img className={st.scribble2} src={scribble2} alt="Scribble" />
                    </div>
                    <button onClick={onBuy} className={st.button} type="button">
                        {buttonText}
                    </button>

                    <div className={st.scribble1Block}>
                        <img className={st.scribble1} src={scribble1} alt="Scribble" />
                    </div>
                </div>

                <img className={st.stars} src={stars} alt="Starts" />
                <img className={st.scribble3} src={scribble3} alt="Scribble" />
                <img className={st.scribble4} src={scribble4} alt="Scribble" />
            </div>
        </section>
    );
};
export default memo(HeaderBlock);
