const colors = require('colors');
const { getOrThrow } = require('../util/cache-mgr');
const Config     = require ('../config/config');
const HttpClient = require ('../util/http-client');

function formatArray(arr, keys, title = "", sep = ", ", resetAlternateColor = false) {
    if (!arr || !arr.length) return "";

    let result = title ? title + ": " : "";

    for (let i = 0; i < arr.length; i++) {
        const obj = arr[i];

        let pairs = "";
        for (let j = 0; j < keys.length; j++) {
            const k = keys[j];
            const value = obj[k] ?? "";

            pairs += `${k}=${value}`;
            if (j < keys.length - 1) {
                pairs += ", ";
            }
        }

        let formatted = `[${pairs}]`;

        if (resetAlternateColor && i % 2 === 0)
            formatted = colors.grey (formatted);

        result += formatted;

        if (i < arr.length - 1)
            result += sep;
    }

    return result;
}

function formatArrayMultiLine(
    arr,
    keys,
    title = "",
    perLine = 1,
    showIndex = true,
) {
    if (!arr || !arr.length) return "";

    let result = title ? title + ":\n" : "";

    for (let i = 0; i < arr.length; i++) {
        const obj = arr[i];

        if (showIndex)
            result += (i+1) + ": ";

        let formatted = "[\n";

        for (let j = 0; j < keys.length; j++) {
            const k = keys[j];
            const value = obj[k] ?? "";

            formatted += `  ${k}=${value}`;

            // decide separator
            const isEndOfLine = (j + 1) % perLine === 0;
            const isLast = j === keys.length - 1;

            if (!isLast) {
                formatted += isEndOfLine ? "\n" : ", ";
            }
        }

        formatted += "\n]";

        result += formatted;

        if (i < arr.length - 1)
            result += "\n"; // separate objects
    }

    return result;
}

function formatObjects (obj) {
  const pairs = Object.entries(obj)
    .map(([k, v]) => `${k}=${v}`);
  
  return `[${pairs.join(", ")}]`;
}

async function auth () {
    try {
        const { host, clientId, username, password } = Config.auth;
        const authURL = `https://${host}/auth/token/oauth2`;

        const payload = {
            method: "POST",
            headers: {
                "Content-Type" : "application/json",
                "Accept"       : "application/json",
            },
            body: JSON.stringify({
                "client_id"  : clientId,
                "username"   : username,
                "password"   : password,
                "grant_type" : "password"
            })
        };

        const res = await HttpClient.fetch (
            authURL,
            payload,
            // custom options
            { redirectMeansError: true }
        );

        return res.json ();
    } catch (err) {
        throw err;
    }
}

async function init (token = "not set") {
    try {
        const { init } = Config;
        const url = `https://${init.rgsHost}/sgs/v1/game/init`;
        const res = await HttpClient.fetch (
            url,
            {
                method: "POST",
                headers: {
                    "Accept"       : "application/json, text/plain, */*",
                    "Content-Type" : "application/json",
                },
                body: JSON.stringify ({
                    adapter      : "jupiter",
                    gameId       : init.gameId,
                    gameVersion  : "1.1.0",
                    "currencyMultiplier" : init.currencyMultiplier,
                    jurisdiction : init.jurisdiction,
                    locale       : init.locale,
                    moneyMode    : init.moneyMode,
                    partnerId    : init.partnerId,
                    token,
                })
            },
            { redirectMeansError: true }
        );
        return res.json();
    } catch (err) {
        throw err;
    }
}

async function sync (prevRound) {
    try {
        const { sync } = Config;
        const url = `https://${sync.rgsHost}/sgs/v1/game/sync`;

        const res = await HttpClient.fetch (
            url,
            {
                method: "POST",
                headers: {
                    "Accept"       : "application/json, text/plain, */*",
                    "Content-Type" : "application/json",
                },
                body: JSON.stringify ({
                    "sessionId"   : prevRound.sessionId,
                    "gameId"      : sync.gameId,
                })
            },
            { redirectMeansError: true }
        );

        return res.json();
    } catch (err) {
        throw err;
    }
}

async function play (prevRound) {
    try {
        const { play } = Config;
        const url = `https://${play.rgsHost}/sgs/v1/game/play`;


        const payload = {
            method: "POST",
            headers: {
                "Accept"       : "application/json, text/plain, */*",
                "Content-Type" : "application/json",
            },
            body: JSON.stringify ({
                "betAmount"   : (play.betAmount * play.currencyMultiplier),
                "buyFeature"  : play.buyFeature,
                "featureMode" : play.featureMode,
                "moneyMode"   : play.moneyMode,
                "currencyMultiplier" : play.currencyMultiplier,
                "timestamp"   : new Date().toISOString(),
                "sessionId"   : prevRound.sessionId,
                "gameId"      : play.gameId,
                "cheats"      : play.cheats && JSON.parse (play.cheats),
                "options"     : {
                    "extraSpin": false,
                }
            })
        };

        const res = await HttpClient.fetch (
            url, payload,
            { redirectMeansError: true }
        );

        return res.json();
    } catch (err) {
        throw err;
    }
}

async function next (prevRound) {
    try {
        const { next } = Config;
        const url = `https://${next.rgsHost}/sgs/v1/game/action`;
        // const gamble = next.maxLevel;
        const gamble = false;

        const payload = {
            method: "POST",
            headers: {
                "Accept"       : "application/json, text/plain, */*",
                "Content-Type" : "application/json",
            },
            body: JSON.stringify ({
                "sessionId"          : prevRound.sessionId,
                "currencyMultiplier" : next.currencyMultiplier,
                "currRound"   : prevRound.roundId,
                "action"      : 'play-next',
                "data"        : {
                    "options" : {
                        "gamble"  : gamble,
                    },
                    "gameId"  : next.gameId,
                },
                "timestamp"   : new Date().toISOString(),
                //"cheats"      : JSON.parse (next.cheats),
            })
        };

        const res = await HttpClient.fetch (
            url,
            payload,
            { redirectMeansError: true }
        );

        return res.json();
    } catch (err) {
        throw err;
    }
}

async function finish (prevRound, sessionId = '') {
    try {
        const { finish } = Config;
        const url = `https://${finish.rgsHost}/sgs/v1/game/finish`;

        const res = await HttpClient.fetch (
            url,
            {
                method: "POST",
                headers: {
                    "Accept"       : "application/json, text/plain, */*",
                    "Content-Type" : "application/json",
                },
                body: JSON.stringify ({
                    "sessionId"   : (sessionId === '' ? prevRound.sessionId: sessionId),
                    "roundId"     : prevRound.roundId,
                    "gameId"      : finish.gameId,
                })
            },
            { redirectMeansError: true }
        );

        return res.json();
    } catch (err) {
        throw err;
    }

}

async function extraSpin (prevRound) {
    try {
        const { extraSpin }    = Config;
        const { buyExtraSpin } = prevRound.game;

        const url              = `https://${extraSpin.rgsHost}/sgs/v1/game/play`;
        const payload          =  {
            method: "POST",
            headers: {
                "Accept"       : "application/json, text/plain, */*",
                "Content-Type" : "application/json",
            },
            body: JSON.stringify ({
                "betAmount"   : buyExtraSpin.expectedBet,
                "buyFeature"  : true,
                "featureMode" : buyExtraSpin.featureMode,
                "currencyMultiplier" : extraSpin.currencyMultiplier,
                "moneyMode"   : extraSpin.moneyMode,
                "timestamp"   : new Date().toISOString(),
                "sessionId"   : prevRound.sessionId,
                "gameId"      : extraSpin.gameId,
                "cheats"      : extraSpin.cheats && JSON.parse (extraSpin.cheats),
                "options"     : {
                    "extraSpin": true,
                }
            })
        };

        const res = await HttpClient.fetch (
            url, payload,
            { redirectMeansError: true }
        );

        return res.json();
    } catch (err) {
        throw err;
    }
}

async function history (prevRound) {
    try {
        const { init } = Config;
        const baseURL  = `https://${init.rgsHost}/sgs/v1/game/history/list`;
        const urlObj   = new URL (baseURL);

        urlObj.search = new URLSearchParams ({
            "sessionId" : prevRound.sessionId,
            "gameId"    : init.gameId,
        }).toString ();

        const payload = {
            method: "GET",
            headers: {
                "Accept"       : "application/json, text/plain, */*",
                "Content-Type" : "application/json",
            },
        };

        const res = await HttpClient.fetch (
            urlObj.toString (),
            payload,
            { redirectMeansError: true }
        );

        return res.json();

    } catch (err) {
        throw err;
    }
}

module.exports = {
    auth, init,
    sync, play,
    next, finish,
    extraSpin, formatArray,
    formatObjects, history,
    formatArrayMultiLine,
};
