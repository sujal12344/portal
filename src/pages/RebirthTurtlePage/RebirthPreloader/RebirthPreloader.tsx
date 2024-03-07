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
                src="https://static.wavesducks.com/img/rebirth/outcomes/beach_d.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://static.wavesducks.com/img/rebirth/outcomes/beach_g.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://static.wavesducks.com/img/rebirth/outcomes/beach_r.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://static.wavesducks.com/img/rebirth/outcomes/art_fire_tail.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://static.wavesducks.com/img/rebirth/outcomes/art_fire_shield.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED500.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED100.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED50.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED25.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED20.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED15.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED10.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://staging.wavesducks.com/api/v1/images/ART-FEED5.svg"
            />
            <img
                alt="preloader"
                onDragStart={preventDragHandler}
                className="rebirth-preloader__img"
                src="https://static.wavesducks.com/img/rebirth/outcomes/beach_s.svg"
            />
        </div>
    </div>
);

export default RebirthPreloader;
