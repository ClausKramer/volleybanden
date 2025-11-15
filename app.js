// Data Storage Class
class DataStorage {
    constructor() {
        this.storageKey = 'cornholeRankingData';
        this.data = this.loadData();
    }

    loadData() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            return JSON.parse(stored);
        }
        return {
            players: [],
            games: []
        };
    }

    saveData() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    }

    addPlayer(name) {
        const player = {
            id: Date.now().toString(),
            name: name,
            rating: 1500, // Starting ELO rating
            gamesPlayed: 0,
            wins: 0,
            losses: 0
        };
        this.data.players.push(player);
        this.saveData();
        return player;
    }

    getPlayers() {
        return this.data.players;
    }

    getPlayerById(id) {
        return this.data.players.find(p => p.id === id);
    }

    updatePlayer(id, updates) {
        const player = this.getPlayerById(id);
        if (player) {
            Object.assign(player, updates);
            this.saveData();
        }
    }

    deletePlayer(id) {
        this.data.players = this.data.players.filter(p => p.id !== id);
        this.saveData();
    }

    addGame(gameData) {
        const game = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            ...gameData
        };
        this.data.games.push(game);
        this.saveData();
        return game;
    }

    getGames() {
        return this.data.games;
    }

    exportData() {
        return JSON.stringify(this.data, null, 2);
    }

    importData(jsonString) {
        try {
            const imported = JSON.parse(jsonString);
            this.data = imported;
            this.saveData();
            return true;
        } catch (e) {
            return false;
        }
    }
}

// ELO Rating Calculator
class ELORatingCalculator {
    constructor(kFactor = 32) {
        this.kFactor = kFactor;
    }

    calculateExpectedScore(ratingA, ratingB) {
        return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
    }

    calculateNewRating(currentRating, expectedScore, actualScore) {
        return Math.round(currentRating + this.kFactor * (actualScore - expectedScore));
    }

    calculateRatingChanges(team1Players, team2Players, team1Won) {
        // Calculate average team ratings
        const team1AvgRating = team1Players.reduce((sum, p) => sum + p.rating, 0) / team1Players.length;
        const team2AvgRating = team2Players.reduce((sum, p) => sum + p.rating, 0) / team2Players.length;

        // Calculate expected scores
        const team1Expected = this.calculateExpectedScore(team1AvgRating, team2AvgRating);
        const team2Expected = this.calculateExpectedScore(team2AvgRating, team1AvgRating);

        // Actual scores (1 for win, 0 for loss)
        const team1Actual = team1Won ? 1 : 0;
        const team2Actual = team1Won ? 0 : 1;

        // Calculate rating changes for each player
        const changes = {};

        team1Players.forEach(player => {
            const newRating = this.calculateNewRating(player.rating, team1Expected, team1Actual);
            changes[player.id] = {
                oldRating: player.rating,
                newRating: newRating,
                change: newRating - player.rating
            };
        });

        team2Players.forEach(player => {
            const newRating = this.calculateNewRating(player.rating, team2Expected, team2Actual);
            changes[player.id] = {
                oldRating: player.rating,
                newRating: newRating,
                change: newRating - player.rating
            };
        });

        return changes;
    }
}

// Main Application
class CornHoleRankingApp {
    constructor() {
        this.storage = new DataStorage();
        this.eloCalculator = new ELORatingCalculator();
        this.currentPage = 'rankings';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupForms();
        this.setupExportImport();
        this.render();
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const page = btn.getAttribute('data-page');
                this.navigateTo(page);
            });
        });
    }

    navigateTo(page) {
        // Update active nav button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-page') === page) {
                btn.classList.add('active');
            }
        });

        // Update active page
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(`${page}-page`).classList.add('active');

        this.currentPage = page;
        this.render();
    }

    setupForms() {
        // Add player form
        document.getElementById('add-player-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('player-name');
            const name = nameInput.value.trim();

            if (name) {
                this.storage.addPlayer(name);
                nameInput.value = '';
                this.render();
                alert(`Player "${name}" added successfully!`);
            }
        });

        // Game result form
        document.getElementById('game-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitGameResult();
        });
    }

    setupExportImport() {
        document.getElementById('export-data').addEventListener('click', () => {
            const data = this.storage.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `cornhole-rankings-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });

        document.getElementById('import-data').addEventListener('click', () => {
            document.getElementById('import-file').click();
        });

        document.getElementById('import-file').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const success = this.storage.importData(event.target.result);
                    if (success) {
                        alert('Data imported successfully!');
                        this.render();
                    } else {
                        alert('Failed to import data. Please check the file format.');
                    }
                };
                reader.readAsText(file);
            }
        });
    }

    submitGameResult() {
        const team1Player1Id = document.getElementById('team1-player1').value;
        const team1Player2Id = document.getElementById('team1-player2').value;
        const team2Player1Id = document.getElementById('team2-player1').value;
        const team2Player2Id = document.getElementById('team2-player2').value;
        const team1Score = parseInt(document.getElementById('team1-score').value);
        const team2Score = parseInt(document.getElementById('team2-score').value);

        // Validate unique players
        const playerIds = [team1Player1Id, team1Player2Id, team2Player1Id, team2Player2Id];
        if (new Set(playerIds).size !== 4) {
            alert('Each player can only be selected once!');
            return;
        }

        // Determine winner
        if (team1Score === team2Score) {
            alert('Scores cannot be equal. Please enter different scores.');
            return;
        }

        const team1Won = team1Score > team2Score;

        // Get player objects
        const team1Players = [
            this.storage.getPlayerById(team1Player1Id),
            this.storage.getPlayerById(team1Player2Id)
        ];
        const team2Players = [
            this.storage.getPlayerById(team2Player1Id),
            this.storage.getPlayerById(team2Player2Id)
        ];

        // Calculate rating changes
        const ratingChanges = this.eloCalculator.calculateRatingChanges(
            team1Players,
            team2Players,
            team1Won
        );

        // Update player stats
        [...team1Players, ...team2Players].forEach(player => {
            const change = ratingChanges[player.id];
            this.storage.updatePlayer(player.id, {
                rating: change.newRating,
                gamesPlayed: player.gamesPlayed + 1,
                wins: player.wins + (ratingChanges[player.id].change > 0 ? 1 : 0),
                losses: player.losses + (ratingChanges[player.id].change <= 0 ? 1 : 0)
            });
        });

        // Save game
        this.storage.addGame({
            team1: {
                player1: { id: team1Player1Id, name: team1Players[0].name },
                player2: { id: team1Player2Id, name: team1Players[1].name },
                score: team1Score
            },
            team2: {
                player1: { id: team2Player1Id, name: team2Players[0].name },
                player2: { id: team2Player2Id, name: team2Players[1].name },
                score: team2Score
            },
            winner: team1Won ? 'team1' : 'team2',
            ratingChanges: ratingChanges
        });

        // Reset form
        document.getElementById('game-form').reset();

        // Show success message
        alert('Game result submitted successfully!');

        // Navigate to rankings
        this.navigateTo('rankings');
    }

    render() {
        this.renderRankings();
        this.renderPlayers();
        this.renderGameHistory();
        this.populatePlayerSelects();
        this.updateStats();
    }

    renderRankings() {
        const tbody = document.getElementById('rankings-body');
        const players = this.storage.getPlayers()
            .sort((a, b) => b.rating - a.rating);

        if (players.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No players yet. Add players to get started!</td></tr>';
            return;
        }

        tbody.innerHTML = players.map((player, index) => {
            const winRate = player.gamesPlayed > 0
                ? ((player.wins / player.gamesPlayed) * 100).toFixed(1)
                : '0.0';

            return `
                <tr>
                    <td>${index + 1}</td>
                    <td><strong>${player.name}</strong></td>
                    <td><strong>${player.rating}</strong></td>
                    <td>${player.gamesPlayed}</td>
                    <td>${player.wins}</td>
                    <td>${player.losses}</td>
                    <td>${winRate}%</td>
                </tr>
            `;
        }).join('');
    }

    renderPlayers() {
        const container = document.getElementById('players-container');
        const players = this.storage.getPlayers()
            .sort((a, b) => a.name.localeCompare(b.name));

        if (players.length === 0) {
            container.innerHTML = '<p class="empty-state">No players added yet.</p>';
            return;
        }

        container.innerHTML = players.map(player => `
            <div class="player-card">
                <div class="player-info">
                    <div class="player-name">${player.name}</div>
                    <div class="player-stats">
                        Rating: ${player.rating} | Games: ${player.gamesPlayed}
                    </div>
                </div>
                <button class="btn btn-danger" onclick="app.deletePlayer('${player.id}', '${player.name}')">
                    Delete
                </button>
            </div>
        `).join('');
    }

    deletePlayer(id, name) {
        if (confirm(`Are you sure you want to delete player "${name}"?`)) {
            this.storage.deletePlayer(id);
            this.render();
        }
    }

    renderGameHistory() {
        const container = document.getElementById('history-container');
        const games = this.storage.getGames().reverse(); // Most recent first

        if (games.length === 0) {
            container.innerHTML = '<p class="empty-state">No games recorded yet.</p>';
            return;
        }

        container.innerHTML = games.map(game => {
            const date = new Date(game.date).toLocaleString();
            const team1Class = game.winner === 'team1' ? 'winner' : 'loser';
            const team2Class = game.winner === 'team2' ? 'winner' : 'loser';

            return `
                <div class="game-card">
                    <div class="game-header">
                        <div class="game-date">${date}</div>
                    </div>
                    <div class="game-teams">
                        <div class="team ${team1Class}">
                            <div class="team-label">${game.winner === 'team1' ? '👑 Winners' : 'Losers'}</div>
                            <div class="team-players">
                                ${game.team1.player1.name}<br>
                                ${game.team1.player2.name}
                            </div>
                            <div class="team-score">${game.team1.score}</div>
                        </div>
                        <div class="vs-divider">VS</div>
                        <div class="team ${team2Class}">
                            <div class="team-label">${game.winner === 'team2' ? '👑 Winners' : 'Losers'}</div>
                            <div class="team-players">
                                ${game.team2.player1.name}<br>
                                ${game.team2.player2.name}
                            </div>
                            <div class="team-score">${game.team2.score}</div>
                        </div>
                    </div>
                    <div class="rating-changes">
                        ${Object.entries(game.ratingChanges).map(([id, change]) => {
                            const player = game.team1.player1.id === id ? game.team1.player1 :
                                         game.team1.player2.id === id ? game.team1.player2 :
                                         game.team2.player1.id === id ? game.team2.player1 :
                                         game.team2.player2;
                            const changeClass = change.change > 0 ? 'positive' : 'negative';
                            const changeSign = change.change > 0 ? '+' : '';
                            return `<span class="rating-change ${changeClass}">
                                ${player.name}: ${changeSign}${change.change}
                            </span>`;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    populatePlayerSelects() {
        const selects = [
            'team1-player1',
            'team1-player2',
            'team2-player1',
            'team2-player2'
        ];

        const players = this.storage.getPlayers()
            .sort((a, b) => a.name.localeCompare(b.name));

        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            const currentValue = select.value;

            select.innerHTML = '<option value="">Select player...</option>' +
                players.map(player =>
                    `<option value="${player.id}">${player.name} (${player.rating})</option>`
                ).join('');

            if (currentValue) {
                select.value = currentValue;
            }
        });
    }

    updateStats() {
        const players = this.storage.getPlayers();
        const games = this.storage.getGames();

        document.getElementById('total-players').textContent = players.length;
        document.getElementById('total-games').textContent = games.length;
    }
}

// Initialize app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CornHoleRankingApp();
});
