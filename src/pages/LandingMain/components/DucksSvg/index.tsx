import cn from 'classnames';

import useWindowSize from '$/hooks/useWindowSize';

import { ducks, mobileDucks } from './config';
import st from './DucksSvg.module.scss';

interface Props {
    scrolledPercent: number;
}

const getOpacity = ({ isMain, scrolledPercent, threshold }) => {
    if (isMain) {
        return 0;
    }

    return scrolledPercent > threshold ? 1 : 0;
};

const DucksSvg = ({ scrolledPercent }: Props): JSX.Element => {
    const { width } = useWindowSize();
    const isMobile = width < 768;

    const ducksConfig = isMobile ? mobileDucks : ducks;

    const renderDucks = () =>
        Object.values(ducksConfig).map(({ id, bottom, height, contentWidth, items, threshold }) => (
            <div
                className={st.ducksRow}
                style={{
                    bottom,
                    height,
                    transform:
                        scrolledPercent > threshold
                            ? 'translateY(0)'
                            : `translateY(${((parseInt(bottom, 10) * 0.5) / parseInt(height, 10)) * 100}%)`,
                }}
                key={id}
            >
                <div className={st.ducksInnerRow} style={{ width: contentWidth }}>
                    {items.map(({ imgSrc, width, isMain }, i) => (
                        <img
                            key={imgSrc}
                            style={{
                                width,
                                opacity: getOpacity({ isMain, scrolledPercent, threshold }),
                                transform:
                                    scrolledPercent > threshold
                                        ? 'translateX(0)'
                                        : `translateX(${100 * (Math.floor(items.length / 2) - i)}%)`,
                            }}
                            className={st.duck}
                            src={imgSrc}
                            alt=""
                        />
                    ))}
                </div>
            </div>
        ));

    return (
        <div className={st.ducksSvg}>
            {renderDucks()}

            <div
                style={{
                    position: 'absolute',
                    bottom: ducksConfig.level4.bottom,
                    left: '50%',
                    transform:
                        scrolledPercent < ducksConfig.level4.threshold
                            ? `translateY(${isMobile ? '-70%' : '-30%'}) translateX(-50%) scale(1.5)`
                            : 'translateY(0) translateX(-50%) scale(1)',
                    height: ducksConfig.level4.height,
                    width: isMobile ? '24%' : '12.8%',
                    transition: 'transform 1s',
                    willChange: 'transform',
                }}
            >
                <div
                    className={cn(st.duckShadow, {
                        [st.hidden]: scrolledPercent > ducksConfig.level4.threshold,
                    })}
                />

                <img
                    className={cn(st.duckImg, st.duckMain)}
                    src={ducksConfig.level4.items.find(({ isMain }) => isMain)?.imgSrc}
                    alt=""
                />
            </div>
        </div>
    );
};

export default DucksSvg;
