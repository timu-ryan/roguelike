(function (root) {
    'use strict';


    var Utils = {
        randInt: function (min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        },
        // ограничить value
        clamp: function (v, min, max) {
            return Math.max(min, Math.min(max, v));
        },
        // перемешать массив
        shuffle: function (arr) {
            var a = arr.slice();
            for (var i = a.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var t = a[i]; a[i] = a[j]; a[j] = t;
            }
            return a;
        },
        // расстояние (как в городе с сеточной разметкой)
        manhattan: function (x1, y1, x2, y2) {
            return Math.abs(x1 - x2) + Math.abs(y1 - y2);
        },
        // для хранения координат
        key: function (x, y) { return x + ',' + y; },
        // находится ли точка внутри прямоугольника
        inside: function (x, y, w, h) {
            return x >= 0 && y >= 0 && x < w && y < h;
        }
    };


    root.RL = root.RL || {};
    root.RL.U = Utils;


})(window);