(function (root) {
    'use strict';


    var C = {
        COLS: 40,
        ROWS: 24,


        // контент
        ENEMY_COUNT: 10,
        POTION_COUNT: 10,
        SWORD_COUNT: 2,


        // комнаты и коридоры
        ROOM_MIN: 3,
        ROOM_MAX: 8,
        ROOM_COUNT_MIN: 5,
        ROOM_COUNT_MAX: 10,
        V_CORRIDORS_MIN: 3,
        V_CORRIDORS_MAX: 5,
        H_CORRIDORS_MIN: 3,
        H_CORRIDORS_MAX: 5,


        // баланс
        HERO_MAX_HP: 100,
        HERO_BASE_ATK: 10,
        ENEMY_HP: 40,
        ENEMY_ATK: 6,
        POTION_HEAL: 30, // +ХП
        SWORD_BONUS: 10, // +урон


        // тайлы
        TILE: {
            WALL: 0,
            FLOOR: 1
        },


        // предметы
        ITEM: {
            NONE: 0,
            POTION: 1,
            SWORD: 2
        },


        // коды клавиш
        KEY: {
            W: 87,
            A: 65,
            S: 83,
            D: 68,
            SPACE: 32
        }
    };


    root.RL = root.RL || {};
    root.RL.C = C;


})(window);