// Backend game status values
export var GameStatus;
(function (GameStatus) {
    GameStatus[GameStatus["UPCOMING"] = 1] = "UPCOMING";
    GameStatus[GameStatus["LIVE"] = 2] = "LIVE";
    GameStatus[GameStatus["FINISHED"] = 3] = "FINISHED";
})(GameStatus || (GameStatus = {}));
// Mock events matching the provided format
export var MOCK_EVENTS = [
    // Live event (started 1 hour ago)
    {
        game_data: {
            game_id: '0022401230',
            team: {
                home: {
                    team_abbreviation: 'OKC',
                    team_id: '1610612760',
                },
                away: {
                    team_abbreviation: 'HOU',
                    team_id: '1610612745',
                },
            },
        },
        _id: '0022401230',
        date: '20241214',
        start_time: '2024-12-15T03:30:00.000000Z',
        title: 'HOU vs OKC',
        type: 'NBA',
    },
    // Upcoming event (starts in 2 hours)
    {
        game_data: {
            game_id: '0022400306',
            team: {
                home: {
                    team_abbreviation: 'MEM',
                    team_id: '1610612763',
                },
                away: {
                    team_abbreviation: 'IND',
                    team_id: '1610612754',
                },
            },
        },
        _id: '0022400306',
        date: '20241201',
        start_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        title: 'IND vs MEM',
        type: 'NBA',
    },
    // Finished event (ended 2 hours ago)
    {
        game_data: {
            game_id: '0022400307',
            team: {
                home: {
                    team_abbreviation: 'CLE',
                    team_id: '1610612739',
                },
                away: {
                    team_abbreviation: 'BOS',
                    team_id: '1610612738',
                },
            },
        },
        _id: '0022400307',
        date: '20241201',
        start_time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        title: 'BOS vs CLE',
        type: 'NBA',
    },
    // Additional events as needed...
];
