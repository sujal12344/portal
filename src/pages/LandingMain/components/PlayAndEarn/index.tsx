import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
    id: string;
}

const PlayAndEarn = ({ id }, ref): JSX.Element => {
    const { t } = useTranslation();

    return <></>;
    // Component not deleted as it can be reused again when other modes like farmhand come along
    // return (
    //     <section id={id} ref={ref} className={cn(commonSt.section, 'ui-section', 'js-snap-section')}>
    //         <h2 className={commonSt.title}>{t('landing_main.play_and_earn.title')}</h2>

    //         <p className={cn(commonSt.text, st.text)}>{t('landing_main.play_and_earn.text')}</p>

    //         <div className={st.cardsList}>

    //         </div>
    //     </section>
    // );
};

export default forwardRef<HTMLDivElement, Props>(PlayAndEarn);
