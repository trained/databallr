export var getRatingTier = function (rating, colorblindMode) {
    if (colorblindMode === void 0) { colorblindMode = false; }
    if (rating >= 97) {
        return {
            label: 'MVP Caliber',
            textColor: colorblindMode ? '#0074D9' : '#FFD700',
            glow: 'radial-gradient(circle at center, rgba(255, 215, 0, 0.9), transparent 70%)',
            animation: 'animate-pulse-slow',
            colorblindFriendly: '#0074D9',
        };
    }
    if (rating >= 94) {
        return {
            label: 'Superstar Caliber',
            textColor: colorblindMode ? '#7FDBFF' : '#FFA500',
            glow: 'radial-gradient(circle at center, rgba(255, 165, 0, 0.7), transparent 70%)',
            animation: 'animate-pulse-slow',
            colorblindFriendly: '#7FDBFF',
        };
    }
    if (rating >= 92) {
        return {
            label: 'All-NBA Caliber',
            textColor: colorblindMode ? '#01FF70' : '#FF4500',
            glow: 'radial-gradient(circle at center, rgba(255, 69, 0, 0.6), transparent 70%)',
            animation: 'animate-pulse-slow',
            colorblindFriendly: '#01FF70',
        };
    }
    if (rating >= 88) {
        return {
            label: 'All-Star Caliber',
            textColor: colorblindMode ? '#FF851B' : '#DC143C',
            glow: 'radial-gradient(circle at center, rgba(220, 20, 60, 0.6), transparent 70%)',
            animation: 'animate-pulse-slow',
            colorblindFriendly: '#FF851B',
        };
    }
    if (rating >= 85) {
        return {
            label: 'Top-50 Caliber',
            textColor: colorblindMode ? '#FFDC00' : '#9400D3',
            glow: 'radial-gradient(circle at center, rgba(148, 0, 211, 0.5), transparent 70%)',
            animation: 'animate-pulse-slow',
            colorblindFriendly: '#FFDC00',
        };
    }
    if (rating >= 81) {
        return {
            label: 'Top-100 Caliber',
            textColor: colorblindMode ? '#B10DC9' : '#9370DB',
            glow: 'radial-gradient(circle at center, rgba(75, 0, 130, 0.5), transparent 70%)',
            animation: '',
            colorblindFriendly: '#B10DC9',
        };
    }
    if (rating >= 78) {
        return {
            label: 'Starter Caliber',
            textColor: colorblindMode ? '#111111' : '#4DA6FF',
            glow: 'radial-gradient(circle at center, rgba(0, 0, 255, 0.4), transparent 70%)',
            animation: '',
            colorblindFriendly: '#111111',
        };
    }
    if (rating >= 75) {
        return {
            label: 'Rotation Caliber',
            textColor: colorblindMode ? '#85144b' : '#1E90FF',
            glow: 'radial-gradient(circle at center, rgba(30, 144, 255, 0.4), transparent 70%)',
            animation: '',
            colorblindFriendly: '#85144b',
        };
    }
    if (rating >= 70) {
        return {
            label: 'Role Player Caliber',
            textColor: colorblindMode ? '#F012BE' : '#20B2AA',
            glow: 'radial-gradient(circle at center, rgba(32, 178, 170, 0.3), transparent 70%)',
            animation: '',
            colorblindFriendly: '#F012BE',
        };
    }
    return {
        label: 'Bench Caliber',
        textColor: colorblindMode ? '#AAAAAA' : '#3CB371',
        glow: 'radial-gradient(circle at center, rgba(60, 179, 113, 0.2), transparent 70%)',
        animation: '',
        colorblindFriendly: '#AAAAAA',
    };
};
