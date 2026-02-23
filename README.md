# Softball Lineup Manager

A React Native mobile application for managing softball team lineups, substitutions, and game tracking according to official softball rules.

## Description

This app helps softball coaches and managers create and manage team lineups, handle substitutions, and track game events. It implements complex softball rules including Designated Players (DP), FLEX players, re-entry rules, and various substitution scenarios.

## Features

- **Lineup Creation**: Build complete softball lineups with 9-10 players
- **Position Management**: Assign players to defensive positions (P, C, 1B-3B, SS, LF, CF, RF)
- **Advanced Rules Support**:
  - Designated Player (DP) - batting only
  - FLEX Player - defensive + batting flexibility
  - Offensive Player (OP) - batting only
- **Substitution Tracking**: Handle player substitutions with re-entry rules
- **Game Logging**: Record all game events and changes
- **Persistent Storage**: Save lineups and game state locally

## Softball Rules Implemented

### Basic Lineup Requirements
- Standard lineup: 9 players (all fielding positions filled)
- Extended lineup: 10 players (when using DP or FLEX)

### Player Types

#### Regular Players
- Field at assigned defensive positions
- Bat in the lineup
- Can be substituted according to re-entry rules

#### Designated Player (DP)
- Bats in the lineup but does not field
- Can be used to replace fielders during the game
- Creates a 10th player in the batting order

#### FLEX Player
- Fields at a defensive position AND bats
- Requires a DP to be present in the lineup
- Can switch between fielding and batting roles

#### Offensive Player (OP)
- Bats only (no fielding)
- Created when DP takes over defensive duties from a regular player

### Substitution Rules

#### Standard Substitution
- Bench player replaces active player
- Starters can re-enter once (2 appearances total)
- Substitutes cannot re-enter once they leave

#### Special Substitutions

**FLEX Bats for DP**
- FLEX takes over batting duties from DP
- DP leaves the game (bench)
- Lineup drops to 9 players

**DP Plays Defense for FLEX**
- DP takes over FLEX's defensive position
- FLEX leaves the game (bench)
- DP becomes DP_FIELD type

**DP Plays Defense for Regular**
- DP replaces regular player on defense
- Regular becomes OP (batting only)
- No player leaves the game

#### Re-entry Rules
- Starters: Can re-enter once (maximum 2 appearances)
- Substitutes: Cannot re-enter after leaving
- FLEX/DP combinations: Special rules apply for role changes

### Position Requirements
- All 9 defensive positions must be filled: P, C, 1B, 2B, 3B, SS, LF, CF, RF
- DP and FLEX are additional roles, not replacements for positions
- BENCH players don't count toward active lineup

## Installation

### Prerequisites
- Node.js >= 20
- React Native development environment
- Android Studio (for Android) or Xcode (for iOS)

### Setup
1. Clone the repository
```bash
git clone <repository-url>
cd softball
```

2. Install dependencies
```bash
npm install
# or
yarn install
```

3. For iOS (macOS only)
```bash
cd ios
pod install
cd ..
```

4. Start the Metro bundler
```bash
npm start
# or
yarn start
```

5. Run on device/emulator
```bash
# Android
npm run android

# iOS
npm run ios
```

## Usage

### Creating a Lineup
1. Start a new game or load existing lineup
2. Add players to positions:
   - Select defensive positions first (P, C, 1B, etc.)
   - Add DP if needed (10th batter)
   - Add FLEX if DP is present (fills remaining position + batting)
   - Add bench players

3. Validate lineup ensures all rules are followed

### During Game
- **Substitute**: Replace active player with bench player
- **Swap Positions**: Exchange defensive positions between fielders
- **Special Moves**: Use DP/FLEX combinations for strategic changes
- All actions are logged and can be reviewed

### Game Management
- View current field positions
- Track batting order
- Monitor re-entry status
- Review game logs

## Building for Production

### Android APK
```bash
npm run apk
```

### iOS Build
```bash
cd ios
# Use Xcode or run build commands
```

## Technologies Used

- **React Native** - Cross-platform mobile framework
- **TypeScript** - Type-safe JavaScript
- **Redux Toolkit** - State management
- **React Navigation** - Screen navigation
- **MMKV** - High-performance storage
- **Formik** - Form handling
- **Yup** - Validation




## Support

For questions or issues, please create an issue in the repository or contact the development team.
