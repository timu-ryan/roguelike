(function (root, $) {
    'use strict';


    var C = root.RL.C;


    function Input(game) {
        this.game = game;
        this.enabled = false;
    }


    Input.prototype.enable = function () {
        if (this.enabled) return;
        this.enabled = true;
        var self = this;
        $(document).on('keydown.rl', function (e) {
            var code = e.which || e.keyCode;
            if (code === C.KEY.SPACE || code === C.KEY.W || code === C.KEY.A || code === C.KEY.S || code === C.KEY.D) {
                e.preventDefault();
                self.game.handleInput(code);
            }
        });
    };


    Input.prototype.disable = function () {
        if (!this.enabled) return;
        this.enabled = false;
        $(document).off('keydown.rl');
    };


    root.RL = root.RL || {};
    root.RL.Input = Input;


})(window, jQuery);