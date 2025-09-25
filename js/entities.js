(function (root) {
    'use strict';


    var C = root.RL.C, U = root.RL.U;


    function Entity(opts) {
        opts = opts || {};
        this.id = opts.id || ('e' + Math.random().toString(36).slice(2));
        this.type = opts.type || 'enemy';
        this.x = opts.x || 0; this.y = opts.y || 0;
        this.maxHp = opts.maxHp || 1;
        this.hp = opts.hp || this.maxHp;
        this.atk = opts.atk || 1;
    }


    Entity.prototype.isAlive = function () { return this.hp > 0; };


    function Entities(map) {
        this.map = map;
        this.player = null;
        this.enemies = [];
    }


    Entities.prototype.spawnPlayer = function (x, y) {
        var p = new Entity({ type: 'player', x: x, y: y, maxHp: C.HERO_MAX_HP, hp: C.HERO_MAX_HP, atk: C.HERO_BASE_ATK });
        p.swords = 0;
        this.player = p;
        this.map.occupied[U.key(x, y)] = true;
        return p;
    };


    Entities.prototype.spawnEnemy = function (x, y) {
        var e = new Entity({ type: 'enemy', x: x, y: y, maxHp: C.ENEMY_HP, hp: C.ENEMY_HP, atk: C.ENEMY_ATK });
        this.enemies.push(e);
        this.map.occupied[U.key(x, y)] = true;
        return e;
    };


    Entities.prototype.moveEntity = function (ent, nx, ny) {
        var k0 = U.key(ent.x, ent.y);
        var k1 = U.key(nx, ny);
        if (!this.map.isWalkable(nx, ny)) return false;
        delete this.map.occupied[k0];
        ent.x = nx; ent.y = ny;
        this.map.occupied[k1] = true;
        return true;
    };


    Entities.prototype.entityAt = function (x, y) {
        for (var i = 0; i < this.enemies.length; i++) {
            var e = this.enemies[i];
            if (e.x === x && e.y === y && e.isAlive()) return e;
        }
        if (this.player && this.player.x === x && this.player.y === y && this.player.isAlive()) return this.player;
        return null;
    };


    Entities.prototype.removeDead = function () {
        var alive = [];
        for (var i = 0; i < this.enemies.length; i++) {
            var e = this.enemies[i];
            if (e.isAlive()) alive.push(e); else delete this.map.occupied[U.key(e.x, e.y)];
        }
        this.enemies = alive;
    };


    root.RL = root.RL || {};
    root.RL.Entities = Entities;


})(window);