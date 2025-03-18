import cn from 'classnames';
import { useCallback } from 'react';

import Title from '$/components/common/Title';
import commonSt from '../../LandingQrHunt.module.scss';
import { useQrHuntContext } from '../../QrHuntContext';
import CardsList from '../CardsList';
import st from './Rewards.module.scss';
import { data } from './config';

const Rewards = (): JSX.Element => {
    const { eventType } = useQrHuntContext();

    // Ensure that data[eventType] exists before mapping
    const renderData = useCallback(() => {
        const rewardsData = data[eventType];

        if (!rewardsData) {
            return <p>No rewards available for this event type.</p>; // Fallback message
        }

        return rewardsData.map(({ value, title, text, yellow, cards, type }) => (
            <li key={value} className={st.item}>
                <p className={st.value}>{value}</p>
                <p className={st.itemTitle}>{title}</p>
                <p className={st.itemText}>
                    {text} <span className={commonSt.yellow}>{yellow}</span>
                </p>
                <CardsList cards={cards} type={type} />
            </li>
        ));
    }, [eventType]);

    return (
        <section className={cn(commonSt.section, st.section)}>
            <Title className={cn(commonSt.title, st.title)}>What are&nbsp;the rewards?</Title>
            <ul className={st.list}>{renderData()}</ul>
        </section>
    );
};

export default Rewards;
