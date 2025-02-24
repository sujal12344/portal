import React, { useState, useEffect } from 'react';
import st from '../../DuckWarsStatistics.module.scss';

interface CalendarProps {
    onSelect: (date: Date) => void;
    onClose: () => void;
    selectedDate: Date | null;
}

const Calendar: React.FC<CalendarProps> = ({ onSelect, onClose, selectedDate: initialSelectedDate }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(initialSelectedDate);
    const [highlightedDate, setHighlightedDate] = useState<Date>(new Date());

    useEffect(() => {
        if (initialSelectedDate) {
            setHighlightedDate(initialSelectedDate);
        } else {
            setHighlightedDate(new Date());
        }
    }, [initialSelectedDate]);

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const handleDateClick = (day: number) => {
        const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        if (newDate <= new Date()) {
            setSelectedDate(newDate);
            setHighlightedDate(newDate);
            onSelect(newDate);
            onClose();
        }
    };

    const renderDays = (): JSX.Element[] => {
        const days: JSX.Element[] = [];
        const today = new Date();
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} className={st.calendarDay}></div>);
        }
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            const isHighlighted = highlightedDate.toDateString() === date.toDateString();
            const isToday = date.toDateString() === today.toDateString();
            const isFuture = date > today;
            days.push(
                <div
                    key={day}
                    className={`${st.calendarDay} ${isSelected ? st.selected : ''} ${isHighlighted ? st.highlighted : ''} ${isToday ? st.today : ''} ${isFuture ? st.future : ''}`}
                    onClick={() => !isFuture && handleDateClick(day)}
                >
                    {day}
                </div>,
            );
        }
        return days;
    };

    const changeMonth = (increment: number) => {
        const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1);
        if (newDate <= new Date()) {
            setCurrentDate(newDate);
        }
    };

    return (
        <div className={st.calendarOverlay} onClick={onClose}>
            <div className={st.calendar} onClick={(e) => e.stopPropagation()}>
                <div className={st.calendarHeader}>
                    <button onClick={() => changeMonth(-1)}>&lt;</button>
                    <h2>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
                    <button
                        onClick={() => changeMonth(1)}
                        disabled={
                            currentDate.getMonth() === new Date().getMonth() &&
                            currentDate.getFullYear() === new Date().getFullYear()
                        }
                    >
                        &gt;
                    </button>
                </div>
                <div className={st.calendarWeekdays}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div key={day} className={st.weekday}>
                            {day}
                        </div>
                    ))}
                </div>
                <div className={st.calendarDays}>{renderDays()}</div>
                <button className={st.closeButton} onClick={onClose}>
                    Close
                </button>
            </div>
        </div>
    );
};

export default Calendar;
