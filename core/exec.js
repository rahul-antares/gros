const colors = require('colors');
const Actions = require ('./actions');
const CacheMgr = require('../util/cache-mgr');
const Config = require('../config/config');

function assert(condition, msg) {
    if (!condition) throw new Error(msg);
}

function assertExists(val, msg) {
    if (val == null) throw new Error(msg);
}

function assertHas(obj, key, msg) {
    if (!(key in obj)) throw new Error(msg || `Missing key: ${key}`);
}

function setPlayOptions (prevRound) {
    CacheMgr.set (Config.cache.gamePlay.prevRound, prevRound);
}

function getPlayOptions () {
    CacheMgr.getOrThrow (Config.cache.gamePlay.prevRound);
}

function printExtraSpinMeta (game) {
    console.log (
        colors.yellow (
            'Extra spin metadata :',
            Actions.formatObjects ({ prES: game.extraSpin, ...game.buyExtraSpin })
        )
    );

    console.log();
}

async function auth () {
    try {
        const { key, accessToken, tokenType } = Config.cache.auth;

        const res = await Actions.auth ();
        CacheMgr.set (key, res);
        CacheMgr.set (accessToken, res[accessToken]);
        CacheMgr.set (tokenType, res[tokenType]);

        console.log (colors.bold (colors.cyan ("Auth OK, Token = ", res[accessToken].substring(0, 10), '...')));
    } catch (err) {
        err.action = "ACTION_AUTH";
        throw err;
    }
}

async function init () {
    try {
        const token = CacheMgr.getOrThrow (
            Config.cache.auth.accessToken,
            "Access Token not found, might want to complete the AUTH action"
        );
        const res = await Actions.init (token);

        const { sessionId } = Config.cache.gamePlay;
        assertHas (res, sessionId, "Session Id not found, something wrong with INIT action");
        CacheMgr.set (sessionId, res[sessionId]);

        const round = res.initState?.round;
        assertExists (round, "Previous game round not found");

        CacheMgr.set (Config.cache.gamePlay.prevRound, { ...round, sessionId: res.sessionId });

        console.log (colors.bold (colors.cyan ("Init OK, SessionId = ", res[sessionId])));
    } catch (err) {
        err.action = "ACTION_INIT";
        throw err;
    }
}

async function sync () {
    try {
        const prevRound = CacheMgr.getOrThrow (
            Config.cache.gamePlay.prevRound,
            "Previous round not found, might want to complete the INIT action"
        );

        const res           = await Actions.sync (prevRound);
        const { timestamp } = Config.cache.gamePlay;
        assertHas (res, timestamp, "Time Stamp not found, something wrong with SYNC action");

        CacheMgr.set (timestamp, res[timestamp]);
        console.log (colors.bold (colors.cyan ("Sync OK, time-stamp = ", res[timestamp].substring(0, 10), '...\n')));
    } catch (err) {
        err.action = "ACTION_SYNC";
        throw err;
    }
}

async function play () {
    try {
        const prevRound = CacheMgr.getOrThrow (
            Config.cache.gamePlay.prevRound,
            "Previous round not found, might want to complete the INIT action"
        );

        const res = await Actions.play (prevRound);
        CacheMgr.set (Config.cache.gamePlay.prevRound, res);

        console.log (
            colors.bold (
                colors.cyan (
                    "Play OK\nWinAmount = ",
                    res.winAmount,
                    ", BetAmount =",
                    res.betAmount,
                    Actions.formatArray (res.game.fsStatus, ["draw", "status", "level"], "FS-STATUS"),
                )
            )
        );

        printExtraSpinMeta (res.game);

        // if (!!res.game.ended)
        //     await finish ();

    } catch (err) {
        err.action = "ACTION_PLAY";
        throw err;
    }
}

async function next () {
    try {
        const prevRound = CacheMgr.getOrThrow (
            Config.cache.gamePlay.prevRound,
            "Previous round not found, might want to complete the INIT/PLAY action"
        );

        const res = await Actions.next (prevRound);
        console.log (
            colors.bold(
                colors.cyan (
                    "Next OK\nWin =", res.winAmount,
                    ", Bet =", res.betAmount,
                    Actions.formatArray (res.game.fsStatus, ["draw", "status", "level"], "FS-STATUS"),
                )
            )
        );

        printExtraSpinMeta (res.game);

        CacheMgr.set (Config.cache.gamePlay.prevRound, res);

    } catch (err) {
        err.action = "ACTION_NEXT";
        throw err;
    }
}

async function extraSpin (esIters = 1) {
    try {
        while (esIters--) {
            const prevRound = CacheMgr.getOrThrow (
                Config.cache.gamePlay.prevRound,
                "Previous round not found, might want to complete the INIT/PLAY/GAMBLE action"
            );

            console.log (
                colors.bold(
                    colors.yellow (
                        'EXTRA SPIN Bet :',
                        Actions.formatObjects (
                            {
                                expectedBet: prevRound.game.buyExtraSpin.expectedBet,
                                featureMode:prevRound.game.buyExtraSpin.featureMode
                            }
                        )
                    )
                )
            );

            const res = await Actions.extraSpin (prevRound);
            CacheMgr.set (Config.cache.gamePlay.prevRound, res);

            const { game } = res;

            console.log (colors.bold (colors.cyan ( "OK, Win =", res.winAmount, ", Bet =", res.betAmount)));
            printExtraSpinMeta (game);

            // if (res.game.ended)
            await finish ();
        }
    } catch (err) {
        err.action = "ACTION_EXTRA_SPIN";
        throw err;
    }
}

async function finish (sessionId = '') {
    try {
        const prevRound = CacheMgr.getOrThrow (
            Config.cache.gamePlay.prevRound,
            "Previous round not found, might want to complete the INIT/PLAY action"
        );

        const res = await Actions.finish (prevRound, sessionId);
        console.log (colors.bold (colors.cyan ("Finish OK\n")));

    } catch (err) {
        err.action = "ACTION_FINISH";
        throw err;
    }
}

async function history () {
    try {
        const prevRound = CacheMgr.getOrThrow (
            Config.cache.gamePlay.prevRound,
            "Previous round not found, might want to complete the INIT/PLAY action"
        );

        const res = await Actions.history (prevRound);
        const { totalItems, totalPages, data } = res;

        console.log (colors.bold (colors.cyan ("History OK",`${Actions.formatObjects ({ totalItems, totalPages })}`)));
            const keys = ['betAmount', 'winAmount', 'betType', 'currency', 'extraSpin', 'roundId'];
            console.log (colors.yellow (Actions.formatArrayMultiLine (data, keys)))

        } catch (err) {
            err.action = "ACTION_HISTORY";
            throw err;
        }
    }

    async function Execute (options) {
        try {
            let x;

            x = await auth ();
            x = await init ();
            x = await sync ();

            // x = await history ();

            x = await play ();
            // x = await next ();
            x = await finish ();

            // x = await extraSpin (20);
            // x = await finish ();
        } catch (err) {
            // x = await finish ();
            throw err;
        }
    }

    module.exports = Execute;
