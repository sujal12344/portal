import type { Handler } from 'express';

const BANNED_IP = [
    '93.123.183.228', // https://sentry.io/organizations/inals-team/issues/3559018733
    '176.105.201.224', // https://sentry.io/organizations/inals-team/issues/3370605054
];

const banRequests: Handler = (req, res, next) => {
    const ip = req.ip.split(':').reverse()[0];

    if (BANNED_IP.includes(ip)) {
        return res.status(417).send('Something terrible just happened. Please, contact with support team immediately.');
    }

    next();
};

export default banRequests;
