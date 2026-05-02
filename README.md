# Cyber Sleuth: Data Breach Detective

## Game Overview

**Title**: Cyber Sleuth: Data Breach Detective

**Description**: A narrative-driven forensic investigation game where players act as digital forensic investigators solving a cybercrime case. Players analyze emails, server logs, file access records, and employee profiles to identify an insider responsible for a data breach at TechCorp Industries.

**Core Gameplay Loop**: 
1. Review digital evidence organized in case files (emails, logs, profiles)
2. Drag evidence cards onto a detective board and draw connections between related pieces
3. Build a theory about who committed the breach and how
4. Submit an accusation identifying the culprit with supporting reasoning
5. Receive feedback on whether the accusation was correct with a full case explanation

## Code Overview

**How it works**: The game presents two main views - a Case Files browser for reading evidence, and a Detective Board for organizing evidence spatially and drawing connections. Players switch between views using tabs, examine evidence in detail, and ultimately submit an accusation. The game validates the accusation against the configured culprit and shows a resolution screen with the complete story.

**Key variables**:
- `gameState` - Tracks current view, viewed evidence, board state (evidence positions, connections), selected suspect, and accusation reasoning
- `assetCache` - Stores preloaded image assets for quick access
- `audioBuffers` - Stores decoded audio buffers for sound effects and music
- `boardState` - Manages detective board interaction state (zoom, pan, dragging, connections)

**Main functions**:
- `preloadAssets()` - Loads all images and audio files at game start, returns a Promise
- `initializeCaseFiles()` - Generates the folder structure and evidence items in the Case Files view
- `initializeDetectiveBoard()` - Sets up the canvas, evidence sidebar, and board interactions
- `addEvidenceToBoard(evidenceId)` - Creates a draggable evidence card on the detective board
- `setupCardDrag(card)` - Handles drag interactions and connection creation for evidence cards
- `drawConnections()` - Renders connection lines between evidence cards on the canvas
- `checkConnectionClick(x, y)` - Detects clicks on connection lines for deletion
- `openAccusationModal()` - Shows the suspect selection interface with reasoning textarea
- `submitAccusation()` - Validates the player's accusation and shows the resolution
- `showResolution(isCorrect)` - Displays win/lose screen with case explanation

**Important implementation details**:
- Evidence is organized by category (Emails, Server Logs, File Access Records, Employee Profiles) in collapsible folders
- The detective board uses a canvas for drawing connections and DOM elements for draggable evidence cards
- Evidence cards can be dragged around the board; double-tap opens the full evidence viewer
- **Connection System**: Single-tap a card to enter connection mode (card pulses), then tap another card to draw a connection line. Tap a connection line to delete it.
- Board supports panning (drag background) and zoom (pinch on mobile, buttons on desktop)
- Audio uses Web Audio API with decoded buffers for low-latency playback
- Background music loops at reduced volume (0.3 gain) during investigation
- The culprit is configured in gameConfig.culpritId and compared against the player's selection
- Tutorial overlay appears on first investigation start if hints are enabled
- Connection lines are drawn with shadows for visual depth and use configurable colors

## Code Structure

### File Organization

| File | Purpose |
|------|---------|
| `index.html` | HTML structure with screens (briefing, investigation, resolution), modals (evidence viewer, accusation), and navigation |
| `game.js` | Main game logic, evidence management, board interactions, accusation system |
| `style.css` | Visual styling with dark detective theme, responsive layout, animations |
| `game_config.json` | Case configuration (suspects, evidence, culprit, settings) |

### Key Components in game.js

```
run(mode)                    - Entry point, preloads assets and initializes game
├── preloadAssets()          - Loads all images and audio
├── initializeGame()         - Sets up event listeners and initializes views
│   ├── initializeCaseFiles()     - Generates evidence folders and items
│   └── initializeDetectiveBoard() - Sets up canvas and board interactions

Game Flow:
Briefing Screen → Investigation Screen (Case Files / Detective Board) → Accusation Modal → Resolution Screen

Evidence System:
├── openEvidenceViewer(evidence)  - Shows full evidence details in modal
├── addEvidenceToBoard(evidenceId) - Creates draggable card on board
├── setupCardDrag(card)           - Handles drag interactions for evidence cards
└── drawConnections()             - Renders connection lines on canvas

Accusation System:
├── openAccusationModal()    - Shows suspect selection interface
├── submitAccusation()       - Validates accusation against culprit
└── showResolution(isCorrect) - Displays win/lose screen with explanation

Audio System:
├── playSound(soundId)       - Plays one-shot sound effects
├── playBackgroundMusic()    - Starts looping investigation music
└── stopBackgroundMusic()    - Stops background music
```

### State Management

- **window.gameConfig**: Creator-editable case configuration
  - `caseTitle`, `companyName`, `breachType` - Case metadata
  - `suspects[]` - Array of suspect objects with profiles and assets
  - `culpritId` - ID of the guilty suspect
  - `evidence[]` - Array of evidence objects with content and metadata
  - `settings` - Game settings (hints, colors, difficulty)

- **Runtime variables**: Temporary gameplay state
  - `gameState.viewedEvidence` - Set of evidence IDs the player has viewed
  - `gameState.boardEvidence` - Array of evidence cards on the board with positions
  - `gameState.connections` - Array of connection objects between evidence
  - `gameState.selectedSuspect` - Currently selected suspect ID for accusation
  - `boardState` - Board interaction state (zoom, pan, dragging)

## Modification Guide

### Which File to Edit

| Change Type | File | Notes |
|------------|------|-------|
| Case content (suspects, evidence) | game_config.json | Edit suspect profiles, evidence content, culprit ID |
| Visual appearance | style.css | Colors, fonts, card styling, animations |
| Game logic | game.js | Evidence system, board interactions, accusation validation |
| UI structure | index.html | Add new screens, modals, or UI elements |
| Settings | game_config.json | Hints, difficulty, board colors |

### Adding New Features

1. **New evidence types**: Add to `evidence[]` in game_config.json with appropriate `type` and `category`
2. **New suspects**: Add to `suspects[]` in game_config.json with unique `id`, `assetId`, and profile info
3. **New board features**: Modify `initializeDetectiveBoard()` and `setupCanvasInteractions()` in game.js
4. **New game settings**: Add to `settings` in game_config.json and expose in `lib.showGameParameters()` call

### Evidence Structure

Each evidence object in game_config.json should have:
- `id` - Unique identifier
- `type` - Evidence type (email, server_log, file_access, profile)
- `category` - Folder category for organization
- `title` - Display title
- `content` - Main evidence text content
- `significance` - Importance level (critical, neutral, red_herring)
- `clueValue` - Numeric weight (1-5) for hint systems
- Optional metadata: `from`, `to`, `date`, `timestamp` depending on type

### Suspect Structure

Each suspect object should have:
- `id` - Unique identifier
- `name` - Full name
- `role` - Job title
- `assetId` - ID of portrait image asset
- `background` - Profile description
- `motive` - Potential reason for breach
- `alibi` - Their explanation/defense

## Important Rules

1. **All JS in .js files** - No inline `<script>` tags in index.html
2. **window.run(mode)** - Required entry point, receives 'edit' or 'play'
3. **gameConfig for creator data only** - Case configuration, not player progress
4. **Asset preloading** - All assets loaded in `preloadAssets()` before game starts
5. **Culprit validation** - Player's `selectedSuspect` compared to `gameConfig.culpritId`
6. **Evidence significance** - Use 'critical', 'neutral', or 'red_herring' to guide players
7. **Audio context** - Web Audio API used for all sound playback with decoded buffers

## Game Design Notes

**The Case**: TechCorp Industries suffered a data breach where proprietary source code was leaked. Four employees had access. Queen Iznora is the culprit - she used stolen credentials (Aydan's) to access files late at night, motivated by financial difficulties from her recent divorce.

**Red Herrings**: 
- Rhea Medina's resentment about missed promotion
- Aydan Zaffran's admin access and compromised credentials
- Aqeef Ardan's security role giving him means and opportunity

**Critical Evidence Trail**:
1. Email from competitor to Iznora offering compensation
2. Iznora's email about financial stress
3. Badge swipe records showing Iznora entering server room
4. Server logs showing Aydan's credentials used from Iznora's workstation
5. Phishing email that compromised Aydan's credentials
6. File access logs showing late-night data transfer
7. Iznora's profile noting financial difficulties

**Win Condition**: Player selects Queen Iznora as the culprit with reasoning that references the evidence trail.
