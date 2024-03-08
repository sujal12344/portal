import { Season } from '$shared/types/ducks';

const IS_IN_SEASON = (date: Date, season: Season): boolean => {
    const month = date.getMonth();
    const day = date.getDate();

    switch (season) {
        case Season.SPRING:
            return (month > 2 && month < 6) || (month === 2 && day >= 21) || (month === 5 && day <= 20);
        case Season.SUMMER:
            return (month > 5 && month < 9) || (month === 5 && day >= 21) || (month === 8 && day <= 20);
        case Season.AUTUMN:
            return (month > 8 && month < 12) || (month === 8 && day >= 21) || (month === 11 && day <= 20);
        case Season.WINTER:
            return month < 2 || (month === 11 && day >= 21) || (month === 2 && day <= 20);
        default:
            return false;
    }
};

export default IS_IN_SEASON;
