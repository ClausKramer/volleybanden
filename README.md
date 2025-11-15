# Corn Hole Tournament Ranking System

A complete web-based ranking system for corn hole tournaments with team play and individual rankings.

## Features

- **Individual Player Rankings**: Track player performance with ELO rating system
- **Team-Based Games**: Play in teams of 2, but rankings are calculated individually
- **Automatic Rating Calculation**: Uses ELO algorithm to fairly calculate rating changes
- **Game History**: View all past games with detailed information
- **Data Export/Import**: Save and restore your tournament data
- **Responsive Design**: Works on desktop and mobile devices

## How to Use

### Getting Started

1. Open `index.html` in your web browser
2. Start by adding players in the "Players" page
3. Report game results in the "Report Game" page
4. View rankings in the "Rankings" page

### Adding Players

1. Navigate to the "Players" page
2. Enter a player name and click "Add Player"
3. Players start with a rating of 1500

### Reporting Game Results

1. Navigate to the "Report Game" page
2. Select Team 1 (Winners):
   - Choose Player 1
   - Choose Player 2
   - Enter their score
3. Select Team 2 (Losers):
   - Choose Player 1
   - Choose Player 2
   - Enter their score
4. Click "Submit Game Result"

**Important**: The team with the higher score should be entered as Team 1.

### Understanding Rankings

- **Rating**: ELO rating (starts at 1500)
- **Games**: Total games played
- **Wins**: Number of games won
- **Losses**: Number of games lost
- **Win %**: Percentage of games won

### ELO Rating System

The system uses the ELO rating algorithm to calculate individual player ratings:

- Players start with a rating of 1500
- When a team wins, both players gain rating points
- When a team loses, both players lose rating points
- Rating changes depend on:
  - The rating difference between teams
  - Upsets (lower-rated team winning) result in larger rating swings

### Data Management

**Export Data**:
- Click "Export Data" in the footer
- Downloads a JSON file with all your data
- Use this to backup your tournament data

**Import Data**:
- Click "Import Data" in the footer
- Select a previously exported JSON file
- Restores all players and game history

## Technical Details

### Data Storage

- Data is stored in browser's localStorage
- Persists between sessions
- Can be exported as JSON for backup
- Format:
  ```json
  {
    "players": [...],
    "games": [...]
  }
  ```

### Files

- `index.html` - Main HTML structure
- `styles.css` - All styling and responsive design
- `app.js` - Application logic, ELO calculations, and data management

### Browser Compatibility

Works on all modern browsers that support:
- localStorage
- ES6 JavaScript
- CSS Grid and Flexbox

## Tips

1. **Regular Backups**: Export your data regularly to avoid losing tournament history
2. **Fair Teams**: Try to balance teams for more competitive games
3. **Rating Stability**: Ratings become more stable after 20+ games per player
4. **Delete Carefully**: Deleting a player doesn't affect past game records, but they won't appear in new games

## Example Tournament Flow

1. Add all players (e.g., Alice, Bob, Charlie, David, Eve, Frank)
2. Create teams randomly or strategically
3. Play games and report results after each match
4. Rankings update automatically
5. View standings to see who's on top
6. Export data at the end of the tournament

Enjoy your corn hole tournament!
