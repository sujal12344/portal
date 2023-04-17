import { useEffect, useState } from 'react';
import cn from 'classnames';

import { steps, images } from './config';
import st from './WavesDucks.module.scss';

const Breeding = (): JSX.Element => {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        setTimeout(() => {
            setCurrentStep((value) => (value + 1) % steps.length);
        }, steps[currentStep].timeout);
    }, [currentStep]);

    return (
        <div className={st.sumContainer}>
            {Object.entries(steps[currentStep].ducks).map(([id, { position, show }]) => (
                <div
                    key={id}
                    className={cn(st.duckWrapper, {
                        [st[position]]: true,
                        [st.show]: show,
                        [st.plusWrapper]: id === 'plus',
                    })}
                >
                    <img className={cn(st.duck, { [st.plus]: id === 'plus' })} src={images[id]} alt="" />
                </div>
            ))}
        </div>
    );
};

export default Breeding;
