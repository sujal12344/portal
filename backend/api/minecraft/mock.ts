import express from 'express';
import cors from 'cors';
import { IMinecraftAvailableDucks } from './interface';

const MockRouter = express.Router();
const corsOption = {
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    exposedHeaders: ['x-auth-token'],
};
MockRouter.use(cors(corsOption));

MockRouter.get('/mock/minecraft/available-ducks', (req, res) => {
    const ducks: IMinecraftAvailableDucks[] = [
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: 'DU26KkrR5gArUesewAR9e72dhhFZy8somxUraE4iCLhf',
            level: 1,
        },
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: '8Gs3Yh4YhDUzs88jKowtHAMnLXQsM3RDkNz8b3fDBdY9',
            level: 1,
        },
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: '3eV15TPAeK8tRRTgQe7Bwsckf2RX3EVT13BJ1yYWzC3M',
            level: 1,
        },
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: 'Hddb4612jHx5vpugPi4BhYk8NLxQBwpziAAEU1UFMVaN',
            level: 1,
        },
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: 'Dbr7FRpAPUss6SaSwSanQBTuM9LwJ6ZucVQZvHZNywaK',
            level: 1,
        },
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: 'FGLLX99HwKRrpuej9c5qNFcy7gNfHCyyyAyvv2wbfkQS',
            level: 1,
        },
        {
            ownerAddress: '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
            duckId: 'A8ug8jSsBwXUzUxcPnc9rd2H38gZ4FVJcG7evN47sGdB',
            level: 1,
        },
    ];
    // TODO: ???
    res.status(200).json({ status: 1, data: ducks });
});

export default MockRouter;
