(function (root, $) {
    'use strict';

    function Inventory(bus, entities, $root) {
        this.bus = bus;
        this.entities = entities;
        this.$hp = $('#inv-hp');
        this.$swords = $('#inv-swords');
        this.$atk = $('#inv-atk');

        var self = this;
        function update() { self.render(); }

        // обновляем при любом событии, которое может поменять статы
        bus.on('game-init-done', update);
        bus.on('player-spawn', update);
        bus.on('player-move', update);        // на всякий случай — вдруг будем показывать позицию
        bus.on('pickup-potion', update);
        bus.on('pickup-sword', update);
        bus.on('enemy-hit', update);          // враги ударили героя
        bus.on('player-hit', update);         // не влияет на героя, но пусть будет
        bus.on('enemy-die', update);
        bus.on('game-over', update);

        // первый рендер (вдруг игрок уже создан до подписки)
        this.render();
    }

    Inventory.prototype.render = function () {
        var p = this.entities.player;
        if (!p) return;

        this.$hp.text(p.hp + ' / ' + p.maxHp);
        // если не хранится счётчик мечей, посчитаем по формуле
        var swords = (typeof p.swords === 'number')
            ? p.swords
            : Math.max(0, Math.floor((p.atk - root.RL.C.HERO_BASE_ATK) / root.RL.C.SWORD_BONUS));

        this.$swords.text(swords);
        this.$atk.text(p.atk);
    };

    root.RL = root.RL || {};
    root.RL.Inventory = Inventory;

})(window, jQuery);
