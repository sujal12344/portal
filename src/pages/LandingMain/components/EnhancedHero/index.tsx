import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';

import st from './EnhancedHero.module.scss';

const EnhancedHero = (): JSX.Element => {
    const { t } = useTranslation('LandingMainPage');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [badgeIcon, setBadgeIcon] = useState(0);

    const arkimalIcons = ['🦆', '🦅', '🐂', '🐢', '🐺', '🦁'];

    useEffect(() => {
        setIsLoaded(true);

        // Badge icon rotation
        const iconInterval = setInterval(() => {
            setBadgeIcon((prev) => (prev + 1) % arkimalIcons.length);
        }, 2000);

        return () => {
            clearInterval(iconInterval);
        };
    }, [arkimalIcons.length]);

    useEffect(() => {
        // Particle animation
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const particles: Array<{
            x: number;
            y: number;
            vx: number;
            vy: number;
            size: number;
            opacity: number;
            color: string;
        }> = [];

        // Create themed particles using CSS variables
        const particleColors = ['#ffd252', '#e8511c', '#0055ff', '#e84569'];

        for (let i = 0; i < 40; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                size: Math.random() * 3 + 1.5,
                opacity: Math.random() * 0.5 + 0.3,
                color: particleColors[Math.floor(Math.random() * particleColors.length)],
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((particle) => {
                particle.x += particle.vx;
                particle.y += particle.vy;

                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fillStyle = particle.color;
                ctx.globalAlpha = particle.opacity;
                ctx.fill();
                ctx.globalAlpha = 1;
            });

            requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
        };
    }, []);

    return (
        <section className={`${st.hero} landing-page-event`}>
            <canvas ref={canvasRef} className={st.particleCanvas} />

            <div className={st.backgroundGradient} />

            <div className={st.container}>
                <div className={cn(st.content, { [st.loaded]: isLoaded })}>
                    <div className={st.badge}>
                        <span className={st.badgeIcon}>{arkimalIcons[badgeIcon]}</span>
                        <span className={st.badgeText}>{t('hero.badge')}</span>
                    </div>

                    <h1 className={st.title}>
                        <span className={st.titleWelcome}>{t('hero.title.welcome')}</span>
                        <span className={st.titleSub}>{t('hero.title.sub')}</span>
                    </h1>

                    <p className={st.description}>{t('hero.description')}</p>

                    <div className={st.stats}>
                        <div className={st.stat}>
                            <div className={st.statNumber}>+5k</div>
                            <div className={st.statLabel}>{t('hero.stats.accounts_registered')}</div>
                        </div>
                        <div className={st.stat}>
                            <div className={st.statNumber}>+60k</div>
                            <div className={st.statLabel}>{t('hero.stats.arkimals_minted')}</div>
                        </div>
                        <div className={st.stat}>
                            <div className={st.statNumber}>+30k</div>
                            <div className={st.statLabel}>{t('hero.stats.auctions_finished')}</div>
                        </div>
                    </div>

                    <div className={st.actions}>
                        <button className={st.primaryButton} onClick={() => (window.location.href = ROUTES.WELCOME)}>
                            {t('hero.cta.primary')}
                        </button>
                        <button className={st.secondaryButton} onClick={() => window.open(ROUTES.GUIDE, '_blank')}>
                            <span>{t('hero.cta.secondary')}</span>
                            {/* <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg> */}
                        </button>
                    </div>
                </div>

                <div className={st.heroVisual}>
                    <div className={st.videoContainer}>
                        <video
                            className={st.heroVideo}
                            autoPlay
                            muted
                            loop
                            playsInline
                            poster="./img/landingMain/video-poster.jpeg"
                            controls
                        >
                            <source src="./img/landingMain/promo.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    </div>
                </div>
            </div>

            <div className={st.scrollIndicator}>
                <div className={st.scrollText}>{t('hero.scroll')}</div>
                <div className={st.scrollArrow}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M12 5V19M12 19L5 12M12 19L19 12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>
            </div>
        </section>
    );
};

export default EnhancedHero;
