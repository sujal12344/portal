import cn from 'classnames';

import ImagesLoop from '$/components/common/ImagesLoop';

import st from './DucklingLifecycle.module.scss';
import generateImagesQueue from './utils';

interface Props {
    className?: string;
    timeout?: number;
}

const DucklingLifecycle = ({ className, timeout = 1200 }: Props): JSX.Element => (
    <div className={cn(st.container, className)}>
        <ImagesLoop
            timeout={timeout}
            generateQueue={generateImagesQueue}
            imgClassName={st.img}
            activeImgClassName={st.visible}
            getKey={(src: string, i: number) => src + i}
        />
    </div>
);

export default DucklingLifecycle;
