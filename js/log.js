(function (root, $) {
    'use strict';

    function Log(bus, $el) {
        this.$el = $el;
        var self = this;
        function line(text, cls) {
            self.$el.append('<div class="line ' + (cls || '') + '">' + text + '</div>');
            self.$el.scrollTop(self.$el.prop('scrollHeight'));
        }


        bus.on('game-init-start', function () { line('Инициализация игры…', 'info'); });
        bus.on('game-init-done', function () { line('Игра готова! Удачи!', 'good'); });


        bus.on('player-spawn', function (d) { line('Герой появился в ('+d.x+','+d.y+').', 'info'); });
        bus.on('enemy-spawn', function (d) { line('Появился враг @ ('+d.x+','+d.y+').'); });


        bus.on('player-move', function (d) { line('Герой → ('+d.x+','+d.y+').'); });
        bus.on('pickup-potion', function (d) { line('Поднято зелье: +'+d.heal+' HP ('+d.hp+'/'+d.maxHp+').', 'good'); });
        bus.on('pickup-sword', function (d) { line('Поднят меч: урон +'+d.bonus+' ⇒ '+d.atk+'.', 'good'); });


        bus.on('player-hit', function (d) { line('Удар по врагу @ ('+d.x+','+d.y+') на '+d.damage+' HP ('+d.hp+' осталось).', 'good'); });
        bus.on('enemy-die', function (d) { line('Враг пал @ ('+d.x+','+d.y+').', 'good'); });


        bus.on('enemy-hit', function (d) { line('Враг ударил героя на '+d.damage+' HP ('+d.hp+' осталось).', 'bad'); });
        bus.on('game-over', function () { line('Вы пали в бою. Игра окончена.', 'bad'); });

        bus.on('game-restart', function () {
            line('------------------');
            line('|-- новая игра --|');
            line('------------------');
        });
    }


    root.RL = root.RL || {};
    root.RL.Log = Log;


})(window, jQuery);