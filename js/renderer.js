(function (root, $) {
    'use strict';


    var C = root.RL.C, U = root.RL.U;


    function Renderer($field, map, entities) {
        this.$field = $field;
        this.map = map;
        this.entities = entities;


        // размеры клетки вычисляем из доступного поля: 40×24
        var fw = this.$field.width();
        var fh = this.$field.height();
        this.tile = Math.floor(Math.min(fw / C.COLS, fh / C.ROWS));
        this.width = this.tile * C.COLS;
        this.height = this.tile * C.ROWS;
        this.$field.css({ width: this.width + 'px', height: this.height + 'px' });
    }


    Renderer.prototype._tileClassAt = function (x, y) {
        var k = U.key(x, y);
        var ent = this.entities.entityAt(x, y);
        if (ent) return ent.type === 'player' ? 'tile tileP' : 'tile tileE';


        var item = this.map.items[k] || 0;
        if (item === C.ITEM.POTION) return 'tile tileHP';
        if (item === C.ITEM.SWORD) return 'tile tileSW';


        return this.map.grid[y][x] === C.TILE.WALL ? 'tile tileW' : 'tile';
    };


    Renderer.prototype.render = function () {
        var html = '';
        for (var y = 0; y < C.ROWS; y++) {
            for (var x = 0; x < C.COLS; x++) {
                var cls = this._tileClassAt(x, y);
                var left = (x * this.tile) + 'px';
                var top = (y * this.tile) + 'px';
                var style = 'left:' + left + ';top:' + top + ';width:' + this.tile + 'px;height:' + this.tile + 'px;';


                html += '<div class="' + cls + '" style="' + style + '">';
                // здоровье для юнитов
                var ent = this.entities.entityAt(x, y);
                if (ent) {
                    var pct = Math.round((ent.hp / ent.maxHp) * 100);
                    html += '<div class="health" style="width:' + pct + '%;"></div>';
                }
                html += '</div>';
            }
        }
        this.$field.empty().append(html);
    };


    root.RL = root.RL || {};
    root.RL.Renderer = Renderer;


})(window, jQuery);