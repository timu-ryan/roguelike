(function () {
    'use strict';
    $(function () {
        var game = new Game();
        var log = new RL.Log(game.bus, $('#log'));
        var inv = new RL.Inventory(game.bus, game.entities, $('.inventory'));
        game.init();
        // window.__game = game;
    });
})();