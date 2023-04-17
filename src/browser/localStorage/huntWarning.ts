export const HUNT_WARNING = 'hunt_safety_warning';

export const getHuntWarningWasRead = (): boolean => Boolean(localStorage.getItem(HUNT_WARNING));
export const setHuntWarningWasRead = (): void => {
    localStorage.setItem(HUNT_WARNING, 'true');
};
