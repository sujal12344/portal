const log = (...args) => console.error('localStorage: ', ...args); // eslint-disable-line

const localStorage = {
    set: (key, value) => {
        try {
            global.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            log(error);
        }
    },

    get: (key) => {
        try {
            const item = global.localStorage.getItem(key);

            return item ? JSON.parse(item) : undefined;
        } catch (error) {
            log(error);
            return null;
        }
    },
};

export default localStorage;
