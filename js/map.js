(function (root) {
    'use strict';


    var C = root.RL.C, U = root.RL.U;


    function Map(cols, rows) {
        this.cols = cols; this.rows = rows;
        this.grid = []; // тайлы (WALL/FLOOR)
        this.items = {}; // key(x,y) -> ITEM.*
        this.occupied = {}; // key(x,y) -> true (юниты)
        this.rooms = []; // для отладки/связности
    }


    Map.prototype._fill = function (tile) {
        this.grid = new Array(this.rows);
        for (var y = 0; y < this.rows; y++) {
            this.grid[y] = new Array(this.cols);
            for (var x = 0; x < this.cols; x++) this.grid[y][x] = tile;
        }
    };


    Map.prototype._carveRect = function (x, y, w, h) {
        for (var j = 0; j < h; j++) {
            for (var i = 0; i < w; i++) {
                var xx = x + i, yy = y + j;
                if (U.inside(xx, yy, this.cols, this.rows)) this.grid[yy][xx] = C.TILE.FLOOR;
            }
        }
    };

    Map.prototype._carveLineX = function (y) {
        for (var x = 0; x < this.cols; x++) this.grid[y][x] = C.TILE.FLOOR;
    };


    Map.prototype._carveLineY = function (x) {
        for (var y = 0; y < this.rows; y++) this.grid[y][x] = C.TILE.FLOOR;
    };


    Map.prototype._connectToNearestCorridor = function (cx, cy, vLines, hLines) {
        // ищем ближайшую вертикальную или горизонтальную линию и строем L-образный тоннель
        var best = { d: Infinity, type: 'v', v: 0 };
        for (var i = 0; i < vLines.length; i++) {
            var d = Math.abs(cx - vLines[i]);
            if (d < best.d) best = { d: d, type: 'v', v: vLines[i] };
        }
        for (var j = 0; j < hLines.length; j++) {
            var d2 = Math.abs(cy - hLines[j]);
            if (d2 < best.d) best = { d: d2, type: 'h', v: hLines[j] };
        }
        if (best.type === 'v') {
            var tx = best.v;
            // горизонтально до коридора по X, затем вертикально до любой h-линии (или просто по y до края коридора)
            var xStep = cx < tx ? 1 : -1;
            for (var x = cx; x !== tx; x += xStep) this.grid[cy][x] = C.TILE.FLOOR;
        // вниз-вверх до ближайшей h-линии, если есть, иначе просто ничего — вертикальные коридоры уже на всю карту
        } else {
            var ty = best.v;
            var yStep = cy < ty ? 1 : -1;
            for (var y = cy; y !== ty; y += yStep) this.grid[y][cx] = C.TILE.FLOOR;
        }
    };

    Map.prototype.generate = function () {
        this._fill(C.TILE.WALL);


        // полные коридоры
        var vCnt = U.randInt(C.V_CORRIDORS_MIN, C.V_CORRIDORS_MAX);
        var hCnt = U.randInt(C.H_CORRIDORS_MIN, C.H_CORRIDORS_MAX);


        var vLines = [];
        var hLines = [];


        // случайные, без дубликатов и не по самому краю
        var usedX = {}; var usedY = {};
        while (vLines.length < vCnt) {
            var x = U.randInt(1, this.cols - 2);
            if (!usedX[x]) { usedX[x] = true; vLines.push(x); }
        }
        while (hLines.length < hCnt) {
            var y = U.randInt(1, this.rows - 2);
            if (!usedY[y]) { usedY[y] = true; hLines.push(y); }
        }


        for (var i = 0; i < vLines.length; i++) this._carveLineY(vLines[i]);
        for (var j = 0; j < hLines.length; j++) this._carveLineX(hLines[j]);


        // комнаты
        var rooms = U.randInt(C.ROOM_COUNT_MIN, C.ROOM_COUNT_MAX);
        for (var r = 0; r < rooms; r++) {
            var w = U.randInt(C.ROOM_MIN, C.ROOM_MAX);
            var h = U.randInt(C.ROOM_MIN, C.ROOM_MAX);
            var rx = U.randInt(1, this.cols - w - 2);
            var ry = U.randInt(1, this.rows - h - 2);
            this._carveRect(rx, ry, w, h);
            var cx = Math.floor(rx + w / 2);
            var cy = Math.floor(ry + h / 2);
            this.rooms.push({ x: rx, y: ry, w: w, h: h, cx: cx, cy: cy });
            this._connectToNearestCorridor(cx, cy, vLines, hLines);
        }
    };


    Map.prototype.isWalkable = function (x, y) {
        if (!U.inside(x, y, this.cols, this.rows)) return false;
        if (this.grid[y][x] !== C.TILE.FLOOR) return false;
        if (this.occupied[U.key(x, y)]) return false;
        return true;
    };

    Map.prototype.randomEmptyCell = function () {
        // небольшая попытка: ограниченное число итераций, затем полный перебор
        for (var t = 0; t < 1000; t++) {
            var x = U.randInt(0, this.cols - 1);
            var y = U.randInt(0, this.rows - 1);
            var k = U.key(x, y);
            if (this.grid[y][x] === C.TILE.FLOOR && !this.occupied[k] && !this.items[k]) return { x: x, y: y };
        }
        for (var yy = 0; yy < this.rows; yy++) {
            for (var xx = 0; xx < this.cols; xx++) {
                var kk = U.key(xx, yy);
                if (this.grid[yy][xx] === C.TILE.FLOOR && !this.occupied[kk] && !this.items[kk]) return { x: xx, y: yy };
            }
        }
        return null;
    };


    root.RL = root.RL || {};
    root.RL.Map = Map;


})(window);