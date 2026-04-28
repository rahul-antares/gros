const dotenv = require ('dotenv');
const { extraSpin } = require('./actions');
dotenv.config ({ debug: false, quiet: true });

const networkConf = {
    username    : process.env.UserName,
    password    : process.env.Password,
    authClientId: process.env.AuthClientId,
    authHost    : process.env.AuthHost,
    rgsHost     : process.env.RGSHost,
};

const rgsConf = {
    jurisdiction: process.env.Jurisdiction,
    partnerId   : process.env.PartnerId,
    locale      : process.env.Locale,
};

const gameNBetConf = {
    gameId      : process.env.GameId,
    betAmount   : parseInt (process.env.BetAmount),
    featureMode : parseInt (process.env.FeatureMode),
    buyFeature  : process.env.BuyFeature === 'true',
    moneyMode   : process.env.MoneyMode ,
    extraSpin   : false,
    cheats      : process.env.PlayCheats,
    currencyMultiplier: parseInt(process.env.CurrencyMultiplier),
};

const gambleConf = {
    maxLevelToGamble: parseInt (process.env.MaxLevelToGamble),
};


const Config = {
    auth: {
        host:     networkConf.authHost,
        clientId: networkConf.authClientId,
        username: networkConf.username,
        password: networkConf.password,
    },

    init: {
        rgsHost      : networkConf.rgsHost,
        jurisdiction : rgsConf.jurisdiction,
        locale       : rgsConf.locale,
        partnerId    : rgsConf.partnerId,
        gameId       : gameNBetConf.gameId,
        moneyMode    : gameNBetConf.moneyMode,
        currencyMultiplier: gameNBetConf.currencyMultiplier,
    },

    sync: {
        rgsHost      : networkConf.rgsHost,
        gameId       : gameNBetConf.gameId,
        sessionId    : 'not set',
    },

    play: {
        rgsHost      : networkConf.rgsHost,
        jurisdiction : rgsConf.jurisdiction,
        partnerId    : rgsConf.partnerId,
        locale       : rgsConf.locale,
        moneyMode    : gameNBetConf.moneyMode,
        gameId       : gameNBetConf.gameId,
        featureMode  : gameNBetConf.featureMode,
        betAmount    : gameNBetConf.betAmount,
        buyFeature   : gameNBetConf.buyFeature,
        cheats       : gameNBetConf.cheats,
        sessionId    : 'not set',
        extraSpin: gameNBetConf.extraSpin,
        currencyMultiplier: gameNBetConf.currencyMultiplier,
    },

    next: {
        rgsHost      : networkConf.rgsHost,
        maxLevel     : gambleConf.maxLevelToGamble,
        gameId       : gameNBetConf.gameId,
        sessionId    : 'not set',
        roundId      : 'not-set',
    },

    extraSpin: {
        rgsHost      : networkConf.rgsHost,
        jurisdiction : rgsConf.jurisdiction,
        partnerId    : rgsConf.partnerId,
        locale       : rgsConf.locale,
        moneyMode    : gameNBetConf.moneyMode,
        gameId       : gameNBetConf.gameId,
        featureMode  : gameNBetConf.featureMode,
        betAmount    : gameNBetConf.betAmount,
        buyFeature   : gameNBetConf.buyFeature,
        cheats       : gameNBetConf.cheats,
        sessionId    : 'not set',
        extraSpin: gameNBetConf.extraSpin,
        currencyMultiplier: gameNBetConf.currencyMultiplier,
    },

    finish: {
        rgsHost      : networkConf.rgsHost,
        gameId       : gameNBetConf.gameId,
        sessionId    : 'not set',
    },

    cache: {
        auth: {
            key : 'auth',
            accessToken: 'access_token',
            tokenType: 'token_type',
        },
        gamePlay: {
            sessionId: 'sessionId',
            timestamp: 'timestamp',
            prevRound: 'prevRound',
        },
    }
};

module.exports = Config;
