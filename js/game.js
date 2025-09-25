(function (root, $) {
    'use strict';


    var C = root.RL.C, U = root.RL.U;


    function Game() {
        this.bus = new root.RL.Bus();
        this.$field = $('.field');
        this.$overlay = $('#overlay');
        this.$btnRestart = $('#btn-restart');
        var self = this;
        this.$btnRestart.off('click.rl').on('click.rl', function () {
            self.restart();
        });

        this.map = new root.RL.Map(C.COLS, C.ROWS);
        this.entities = new root.RL.Entities(this.map);
        this.ai = new root.RL.AI(this.entities);
        this.renderer = new root.RL.Renderer(this.$field, this.map, this.entities);
        this.input = new root.RL.Input(this);


        this.gameOver = false;
    }


    Game.prototype._placeItems = function () {
        var i, cell;
        for (i = 0; i < C.POTION_COUNT; i++) {
            cell = this.map.randomEmptyCell();
            if (!cell) break;
            this.map.items[U.key(cell.x, cell.y)] = C.ITEM.POTION;
        }
        for (i = 0; i < C.SWORD_COUNT; i++) {
            cell = this.map.randomEmptyCell();
            if (!cell) break;
            this.map.items[U.key(cell.x, cell.y)] = C.ITEM.SWORD;
        }
    };
    Game.prototype._placeEnemies = function () {
        var i, cell;
        for (i = 0; i < C.ENEMY_COUNT; i++) {
            cell = this.map.randomEmptyCell();
            if (!cell) break;
            var e = this.entities.spawnEnemy(cell.x, cell.y);
            this.bus.emit('enemy-spawn', { x: e.x, y: e.y });
        }
    };


    Game.prototype._placePlayer = function () {
        var cell = this.map.randomEmptyCell();
        var p = this.entities.spawnPlayer(cell.x, cell.y);
        this.bus.emit('player-spawn', { x: p.x, y: p.y });
    };


    Game.prototype.init = function () {
        this.bus.emit('game-init-start');
        this.map.generate();
        this._placeItems();
        this._placeEnemies();
        this._placePlayer();


        this.renderer.render();
        this.input.enable();
        this.bus.emit('game-init-done');
    };

    Game.prototype._tryMovePlayer = function (dx, dy) {
        var p = this.entities.player;
        var nx = p.x + dx, ny = p.y + dy;


        // если клетка занята врагом - не двигаемся (удар по пробелу)
        var enemy = this.entities.entityAt(nx, ny);
        if (enemy && enemy.type === 'enemy') return false;


        if (!this.map.isWalkable(nx, ny)) return false;


        // снять занятость старой клетки
        delete this.map.occupied[U.key(p.x, p.y)];
        p.x = nx; p.y = ny;
        this.map.occupied[U.key(p.x, p.y)] = true;
        this.bus.emit('player-move', { x: p.x, y: p.y });

        // подбор предметов
        var k = U.key(nx, ny);
        var item = this.map.items[k] || 0;
        if (item) {
            if (item === C.ITEM.POTION) {
                var before = p.hp;
                p.hp = U.clamp(p.hp + C.POTION_HEAL, 0, p.maxHp);
                this.bus.emit('pickup-potion', { heal: p.hp - before, hp: p.hp, maxHp: p.maxHp });
            } else if (item === C.ITEM.SWORD) {
                p.atk += C.SWORD_BONUS;
                p.swords = (typeof p.swords === 'number' ? p.swords : 0) + 1;
                this.bus.emit('pickup-sword', { bonus: C.SWORD_BONUS, atk: p.atk, swords: p.swords });
            }
            delete this.map.items[k];
        }
        return true;
    };


    Game.prototype._playerAttack = function () {
        var p = this.entities.player;
        var dirs = [ {x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1} ];
        for (var i = 0; i < dirs.length; i++) {
            var nx = p.x + dirs[i].x, ny = p.y + dirs[i].y;
            var e = this.entities.entityAt(nx, ny);
            if (e && e.type === 'enemy' && e.isAlive()) {
                var before = e.hp;
                e.hp = Math.max(0, e.hp - p.atk);
                this.bus.emit('player-hit', { x: e.x, y: e.y, damage: before - e.hp, hp: e.hp });
                if (e.hp === 0) {
                    this.bus.emit('enemy-die', { x: e.x, y: e.y });
                }
            }
        }
        this.entities.removeDead();
    };

    Game.prototype._enemiesAttackIfAdjacent = function () {
        var p = this.entities.player;
        for (var i = 0; i < this.entities.enemies.length; i++) {
            var e = this.entities.enemies[i];
            if (e.isAlive() && U.manhattan(e.x, e.y, p.x, p.y) === 1) {
                var before = p.hp;
                p.hp = Math.max(0, p.hp - e.atk);
                this.bus.emit('enemy-hit', { damage: before - p.hp, hp: p.hp });
            }
        }
    };


    Game.prototype._afterPlayerAction = function () {
        // враги сначала бьют вблизи, затем ходят
        this._enemiesAttackIfAdjacent();
        if (this.entities.player.isAlive()) {
            this.ai.stepAll();
        }


        if (!this.entities.player.isAlive()) {
            this.gameOver = true;
            this.input.disable();
            this.bus.emit('game-over');
            this.$overlay.addClass('show');
        }
    };


    Game.prototype.restart = function () {
        this.$overlay.removeClass('show');

        this.bus.emit('game-restart');

        this.gameOver = false;

        this.map = new RL.Map(RL.C.COLS, RL.C.ROWS);
        this.entities = new RL.Entities(this.map);
        this.ai = new RL.AI(this.entities);
        this.renderer = new RL.Renderer(this.$field, this.map, this.entities);

        this.init();
    };


    Game.prototype.handleInput = function (code) {
        if (this.gameOver) return;


        var acted = false;
        if (code === C.KEY.W) acted = this._tryMovePlayer(0, -1);
        else if (code === C.KEY.S) acted = this._tryMovePlayer(0, 1);
        else if (code === C.KEY.A) acted = this._tryMovePlayer(-1, 0);
        else if (code === C.KEY.D) acted = this._tryMovePlayer(1, 0);
        else if (code === C.KEY.SPACE) { this._playerAttack(); acted = true; }


        if (acted) {
            this._afterPlayerAction();
            this.renderer.render();
        }
    };


    root.Game = Game;


})(window, jQuery);