import express from 'express';
import PlayersOnline from '../meta/PlayersOnline';

const OnlineRouter = express.Router();

OnlineRouter.get('/', (req, res) => {
    PlayersOnline.count().then((online) => {
        res.send(`<!doctype html>
            <html lang="en">
              <head>
                <meta charset="utf-8">
                <title>Online</title>
              </head>
              <body style="top:0;left:0;width:100%;height:100%;position:fixed;display:flex;align-items:center;justify-content:center;font-size:60vh;line-height:1;font-family:monospace;">
               ${online}
               <script>setTimeout(() => window.location.reload(), 1000)</script>
              </body>
            </html>`);
    }, console.error);
});

export default OnlineRouter;
