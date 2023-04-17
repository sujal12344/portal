import React from 'react';

import './RebirthPreloader.scss';

const preventDragHandler = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
};

const RebirthPreloader = (): JSX.Element => (
    <div className="rebirth-preloader">
        <div className="rebirth-preloader__img-container">
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/perches/G.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/ducks/WWWWWWWP.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/perches/Y.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/ducks/duckling.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/ducks/FFFFFFFF.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/ducks/DDDDDDDD.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/ducks/EEEEEEEE.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://wavesducks.com/api/v1/perches/B.svg"
            />
        </div>
    </div>
);

export default RebirthPreloader;
