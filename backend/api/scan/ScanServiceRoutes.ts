import axios from 'axios';
import express from 'express';

import { logError } from '$shared/services/log';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { PYTHON_MICROSERVICE_URL } from '../../constants';

const ScanServiceRoutes = express.Router();

ScanServiceRoutes.get('*', async (req, res) => {
    const url = req.originalUrl.replace('/api/v0', '');
    axios
        .get(`${PYTHON_MICROSERVICE_URL}${url}`)
        // axios.get(`http://localhost:5001${url}`)
        .then((_result) => {
            res.json(_result.data);
        })
        .catch((e) => {
            logError(e, '[ERROR][SCAN MICROSERVICE]');
            httpClientErrorHandler(e, res);
        });
});

export default ScanServiceRoutes;
