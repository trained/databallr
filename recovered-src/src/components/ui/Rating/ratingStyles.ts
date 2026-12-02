// Utility function to get team color-based styles
export var getTeamBasedRatingStyle = function (rating, teamColor1, teamColor2) {
    var intensity = Math.min(0.8, 0.4 + (rating - 70) * 0.01);
    return {
        background: "linear-gradient(45deg, ".concat(teamColor1, ", ").concat(teamColor2, ", ").concat(teamColor1, ")"),
        boxShadow: "0 0 ".concat(Math.round(8 + (rating - 70) * 0.5), "px ").concat(teamColor1),
        border: "2px solid ".concat(teamColor1),
    };
};
export var getRatingStyles = function (rating, colorblindMode, useTeamColors, teamColors) {
    if (colorblindMode === void 0) { colorblindMode = false; }
    if (useTeamColors === void 0) { useTeamColors = false; }
    // For team-based styles
    if (useTeamColors && teamColors && teamColors.length >= 2) {
        return getTeamBasedRatingStyle(rating, teamColors[0], teamColors[1]);
    }
    // For colorblind-friendly mode
    if (colorblindMode) {
        if (rating >= 97) {
            return {
                background: 'linear-gradient(45deg, #0074D9, #001F3F, #0074D9)',
                boxShadow: '0 0 30px rgba(0, 116, 217, 0.6)',
                border: '2px solid rgba(0, 116, 217, 0.5)',
                animation: 'animate-shine-fast',
            };
        }
        if (rating >= 94) {
            return {
                background: 'linear-gradient(45deg, #7FDBFF, #0074D9, #7FDBFF)',
                boxShadow: '0 0 25px rgba(127, 219, 255, 0.5)',
                border: '2px solid rgba(127, 219, 255, 0.4)',
                animation: 'animate-shine',
            };
        }
        if (rating >= 92) {
            return {
                background: 'linear-gradient(45deg, #01FF70, #2ECC40, #01FF70)',
                boxShadow: '0 0 20px rgba(1, 255, 112, 0.4)',
                border: '2px solid rgba(1, 255, 112, 0.3)',
            };
        }
        if (rating >= 88) {
            return {
                background: 'linear-gradient(45deg, #FF851B, #FF4136, #FF851B)',
                boxShadow: '0 0 18px rgba(255, 133, 27, 0.4)',
                border: '2px solid rgba(255, 133, 27, 0.3)',
            };
        }
        if (rating >= 85) {
            return {
                background: 'linear-gradient(45deg, #FFDC00, #FF851B, #FFDC00)',
                boxShadow: '0 0 15px rgba(255, 220, 0, 0.4)',
                border: '2px solid rgba(255, 220, 0, 0.3)',
            };
        }
        if (rating >= 81) {
            return {
                background: 'linear-gradient(45deg, #B10DC9, #85144b, #B10DC9)',
                boxShadow: '0 0 12px rgba(177, 13, 201, 0.3)',
                border: '2px solid rgba(177, 13, 201, 0.2)',
            };
        }
        if (rating >= 78) {
            return {
                background: 'linear-gradient(45deg, #111111, #333333, #111111)',
                boxShadow: '0 0 10px rgba(17, 17, 17, 0.3)',
                border: '2px solid rgba(17, 17, 17, 0.2)',
            };
        }
        if (rating >= 75) {
            return {
                background: 'linear-gradient(45deg, #85144b, #B10DC9, #85144b)',
                boxShadow: '0 0 10px rgba(133, 20, 75, 0.3)',
                border: '2px solid rgba(133, 20, 75, 0.2)',
            };
        }
        if (rating >= 70) {
            return {
                background: 'linear-gradient(45deg, #F012BE, #B10DC9, #F012BE)',
                boxShadow: '0 0 8px rgba(240, 18, 190, 0.2)',
                border: '2px solid rgba(240, 18, 190, 0.2)',
            };
        }
        return {
            background: 'linear-gradient(45deg, #AAAAAA, #666666, #AAAAAA)',
            boxShadow: '0 0 8px rgba(170, 170, 170, 0.2)',
            border: '2px solid rgba(170, 170, 170, 0.2)',
        };
    }
    // Enhanced regular mode
    if (rating >= 97) {
        return {
            background: 'linear-gradient(45deg, #FFD700, #FFBF00, #FFD700)',
            boxShadow: '0 0 30px rgba(255, 215, 0, 0.7)',
            border: '2px solid rgba(255, 215, 0, 0.6)',
            animation: 'animate-shine-fast',
        };
    }
    if (rating >= 94) {
        return {
            background: 'linear-gradient(45deg, #FFA500, #FF8C00, #FFA500)',
            boxShadow: '0 0 25px rgba(255, 165, 0, 0.6)',
            border: '2px solid rgba(255, 165, 0, 0.5)',
            animation: 'animate-shine',
        };
    }
    if (rating >= 92) {
        return {
            background: 'linear-gradient(45deg, #FF4500, #FF6347, #FF4500)',
            boxShadow: '0 0 22px rgba(255, 69, 0, 0.5)',
            border: '2px solid rgba(255, 69, 0, 0.4)',
        };
    }
    if (rating >= 88) {
        return {
            background: 'linear-gradient(45deg, #DC143C, #CD5C5C, #DC143C)',
            boxShadow: '0 0 20px rgba(220, 20, 60, 0.5)',
            border: '2px solid rgba(220, 20, 60, 0.4)',
        };
    }
    if (rating >= 85) {
        return {
            background: 'linear-gradient(45deg, #9400D3, #8A2BE2, #9400D3)',
            boxShadow: '0 0 18px rgba(148, 0, 211, 0.4)',
            border: '2px solid rgba(148, 0, 211, 0.3)',
        };
    }
    if (rating >= 81) {
        return {
            background: 'linear-gradient(45deg, #4B0082, #6A5ACD, #4B0082)',
            boxShadow: '0 0 15px rgba(75, 0, 130, 0.4)',
            border: '2px solid rgba(75, 0, 130, 0.3)',
        };
    }
    if (rating >= 78) {
        return {
            background: 'linear-gradient(45deg, #0000FF, #4169E1, #0000FF)',
            boxShadow: '0 0 12px rgba(0, 0, 255, 0.4)',
            border: '2px solid rgba(0, 0, 255, 0.3)',
        };
    }
    if (rating >= 75) {
        return {
            background: 'linear-gradient(45deg, #1E90FF, #87CEEB, #1E90FF)',
            boxShadow: '0 0 10px rgba(30, 144, 255, 0.3)',
            border: '2px solid rgba(30, 144, 255, 0.2)',
        };
    }
    if (rating >= 70) {
        return {
            background: 'linear-gradient(45deg, #20B2AA, #66CDAA, #20B2AA)',
            boxShadow: '0 0 10px rgba(32, 178, 170, 0.3)',
            border: '2px solid rgba(32, 178, 170, 0.2)',
        };
    }
    return {
        background: 'linear-gradient(45deg, #3CB371, #2E8B57, #3CB371)',
        boxShadow: '0 0 8px rgba(60, 179, 113, 0.2)',
        border: '2px solid rgba(60, 179, 113, 0.2)',
    };
};
