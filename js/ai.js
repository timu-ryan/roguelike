(function (root) {
    'use strict';


    var U = root.RL.U;


    var DIRS = [
        { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
    ];


    function AI(entities, bus) {
        this.entities = entities;
        this.bus = bus;
    }


    AI.prototype.stepAll = function () {
        var ents = this.entities;
        var player = ents.player;


        for (var i = 0; i < ents.enemies.length; i++) {
            var e = ents.enemies[i];
            if (!e.isAlive()) continue;


            // атака, если рядом (один раз до движения)
            if (U.manhattan(e.x, e.y, player.x, player.y) === 1) {
                var before = player.hp;
                player.hp = Math.max(0, player.hp - e.atk);
                if (this.bus) this.bus.emit('enemy-hit', { damage: before - player.hp, hp: player.hp });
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


            // если после движения рядом с героем — бьём (всё ещё один раз за ход)
            if (U.manhattan(e.x, e.y, player.x, player.y) === 1 && player.isAlive()) {
                var before2 = player.hp;
                player.hp = Math.max(0, player.hp - e.atk);
                if (this.bus) this.bus.emit('enemy-hit', { damage: before2 - player.hp, hp: player.hp });
            }
        }
    };


    root.RL = root.RL || {};
    root.RL.AI = AI;


})(window);