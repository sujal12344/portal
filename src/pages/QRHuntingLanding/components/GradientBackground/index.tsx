import cn from 'classnames';

import st from './GradientBackground.module.scss';

const GradientBackground = (): JSX.Element => (
    <div className={st.container}>
        <div className={cn(st.gradient, st.pink)} />

        <div className={cn(st.gradient, st.blue)} />

        <div className={cn(st.gradient, st.green)} />
    </div>
);

export default GradientBackground;
