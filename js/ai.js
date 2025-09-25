(function (root) {
    'use strict';


    var U = root.RL.U;


    var DIRS = [
        { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
    ];


    function AI(entities) {
        this.entities = entities;
    }


    AI.prototype.stepAll = function () {
        var ents = this.entities;
        var player = ents.player;


        for (var i = 0; i < ents.enemies.length; i++) {
            var e = ents.enemies[i];
            if (!e.isAlive()) continue;


            // атака, если рядом
            if (U.manhattan(e.x, e.y, player.x, player.y) === 1) {
                player.hp = Math.max(0, player.hp - e.atk);
                continue; // если бил, не двигается
            }


            // случайное направление
            var dirs = U.shuffle(DIRS);
            for (var d = 0; d < dirs.length; d++) {
                var nx = e.x + dirs[d].x;
                var ny = e.y + dirs[d].y;
                // враги не наступают на предметы — чтобы не «воровали» лут
                if (this.entities.map.items[U.key(nx, ny)]) continue;
                if (ents.moveEntity(e, nx, ny)) break;
            }


            // если после движения рядом с героем — бьём
            if (U.manhattan(e.x, e.y, player.x, player.y) === 1 && player.isAlive()) {
                player.hp = Math.max(0, player.hp - e.atk);
            }
        }
    };


    root.RL = root.RL || {};
    root.RL.AI = AI;


})(window);