import { FC, useEffect } from 'react';

import st from './AdsComponent.module.scss';

type windowsWithAds = Window &
    typeof globalThis & {
        adsbygoogle: object[];
    };

const AdsComponent: FC = () => {
    useEffect(() => {
        ((window as windowsWithAds).adsbygoogle = (window as windowsWithAds).adsbygoogle || []).push({});
    }, []);

    return (
        <div className={st.adscontainer}>
            <ins
                className="adsbygoogle"
                style={{
                    display: 'block',
                    width: '728px',
                    height: '100%',
                    margin: 'auto',
                }}
                data-ad-client="ca-pub-9048390391266556"
                data-ad-slot="2571299772"
                data-ad-format="auto"
            />
        </div>
    );
};

export default AdsComponent;
