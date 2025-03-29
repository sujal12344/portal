import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import addressGuard from '../../../middlewares/address-guard';
import artefactService from '../../..//services/ArtefactService';
import { parseBoolean, parsePagination, parseSort } from '../../../utils';
import Express from 'express';
import gameService from '../../../services/GameService';

const addressArtefactsRouter = Express.Router();

addressArtefactsRouter.get('/:address/artefacts', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const onlyAvailable = parseBoolean(req.query.onlyAvailable);
    const sort = parseSort(req);

    try {
        const { data } = await artefactService.fetchArtefactsOnAddress(address, { page, size, onlyAvailable }, sort);

        return res.status(200).json({ data, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET ARTEFACTS]', address);
        httpClientErrorHandler(error, res);
    }
});
addressArtefactsRouter.get('/:address/mantles/free', addressGuard, async (req, res) => {
    const { address } = req.params;

    try {
        const { data } = await gameService.fetchFreeMantlesOnAddress(address);

        return res.status(200).json({ data, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET ARTEFACTS]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressArtefactsRouter;
