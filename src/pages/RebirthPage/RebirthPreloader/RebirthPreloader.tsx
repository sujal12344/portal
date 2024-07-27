import React from 'react';

import './RebirthPreloader.scss';
import { preloaders } from './preloaders';

const preventDragHandler = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
};

const RebirthPreloader = ({ rebirthType }: { rebirthType: string }): JSX.Element => {
    const preloader: string[] = Object.values(preloaders[rebirthType]);

    return (
        <div className="rebirth-preloader">
            <div className="rebirth-preloader__img-container">
                {preloader.map((url) => (
                    <img
                        key={url.split('/').pop()}
                        alt="preloader"
                        onDragStart={preventDragHandler}
                        className={`rebirth-preloader__img ${rebirthType}`}
                        src={url}
                    />
                ))}
            </div>
        </div>
    );
};
export default RebirthPreloader;
