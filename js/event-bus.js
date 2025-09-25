(function (root) {
    'use strict';


    function EventBus() {
        this._map = {};
    }
    EventBus.prototype.on = function (evt, fn) {
        (this._map[evt] = this._map[evt] || []).push(fn);
    };
    EventBus.prototype.off = function (evt) {
        delete this._map[evt];
    };
    EventBus.prototype.emit = function (evt, payload) {
        var list = this._map[evt] || [];
        for (var i = 0; i < list.length; i++) list[i](payload);
    };


    root.RL = root.RL || {};
    root.RL.Bus = EventBus;


})(window);
