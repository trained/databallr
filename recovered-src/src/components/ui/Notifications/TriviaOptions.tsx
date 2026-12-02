var _a;
import React from 'react';
export var TriviaOptions = function (_b) {
    var options = _b.options, correctAnswer = _b.correctAnswer, onCorrectAnswer = _b.onCorrectAnswer;
    return (React.createElement("div", { className: "mt-2 space-y-1" }, options.map(function (option, index) { return (React.createElement("button", { key: index, className: "block w-full text-left px-3 py-1 text-sm rounded\n            hover:bg-purple-500/20 transition-colors", onClick: function () {
            if (option === correctAnswer) {
                onCorrectAnswer();
            }
        } }, option)); })));
};
_a = TriviaOptions;
$RefreshReg$(_a, "TriviaOptions");
