(function () {
    'use strict';
    $(function () {
        var game = new Game();
        var log = new RL.Log(game.bus, $('#log'));
        game.init();
        // window.__game = game;
    });
})();