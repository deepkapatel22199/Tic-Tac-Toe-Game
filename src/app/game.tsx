import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Player = 'X' | 'O' | null;
type ActivePlayer = 'X' | 'O';
type Difficulty = 'easy' | 'medium' | 'hard';
type GameMode = 'twoPlayer' | 'ai';

const winningCombinations: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const difficultyLabels: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const isDifficulty = (value: unknown): value is Difficulty => {
  return value === 'easy' || value === 'medium' || value === 'hard';
};

const getParamValue = (value: string | string[] | undefined) => {
  return Array.isArray(value) ? value[0] : value;
};

const getDifficulty = (value: string | string[] | undefined): Difficulty => {
  const difficulty = getParamValue(value);
  return isDifficulty(difficulty) ? difficulty : 'medium';
};

const getMode = (value: string | string[] | undefined): GameMode => {
  return getParamValue(value) === 'ai' ? 'ai' : 'twoPlayer';
};

const getWinningLine = (newBoard: Player[]) => {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo;

    if (
      newBoard[a] &&
      newBoard[a] === newBoard[b] &&
      newBoard[a] === newBoard[c]
    ) {
      return combo;
    }
  }

  return null;
};

const checkWinner = (newBoard: Player[]): Player => {
  const winningLine = getWinningLine(newBoard);
  return winningLine ? newBoard[winningLine[0]] : null;
};

const getEmptyCells = (newBoard: Player[]) => {
  return newBoard
    .map((cell, index) => (cell === null ? index : null))
    .filter((cell): cell is number => cell !== null);
};

const getRandomMove = (newBoard: Player[]) => {
  const emptyCells = getEmptyCells(newBoard);
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
};

const getMediumMove = (newBoard: Player[]) => {
  const emptyCells = getEmptyCells(newBoard);

  for (const cell of emptyCells) {
    const testBoard = [...newBoard];
    testBoard[cell] = 'O';

    if (checkWinner(testBoard) === 'O') {
      return cell;
    }
  }

  for (const cell of emptyCells) {
    const testBoard = [...newBoard];
    testBoard[cell] = 'X';

    if (checkWinner(testBoard) === 'X') {
      return cell;
    }
  }

  if (newBoard[4] === null) {
    return 4;
  }

  const corners = [0, 2, 6, 8].filter((cell) => newBoard[cell] === null);

  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  return getRandomMove(newBoard);
};

const minimax = (
  newBoard: Player[],
  isMaximizing: boolean,
  depth: number,
): number => {
  const gameWinner = checkWinner(newBoard);

  if (gameWinner === 'O') return 10 - depth;
  if (gameWinner === 'X') return depth - 10;

  const emptyCells = getEmptyCells(newBoard);

  if (emptyCells.length === 0) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (const cell of emptyCells) {
      const testBoard = [...newBoard];
      testBoard[cell] = 'O';
      bestScore = Math.max(bestScore, minimax(testBoard, false, depth + 1));
    }

    return bestScore;
  }

  let bestScore = Infinity;

  for (const cell of emptyCells) {
    const testBoard = [...newBoard];
    testBoard[cell] = 'X';
    bestScore = Math.min(bestScore, minimax(testBoard, true, depth + 1));
  }

  return bestScore;
};

const getHardMove = (newBoard: Player[]) => {
  let bestScore = -Infinity;
  let bestMove: number | undefined;

  for (const cell of getEmptyCells(newBoard)) {
    const testBoard = [...newBoard];
    testBoard[cell] = 'O';

    const score = minimax(testBoard, false, 0);

    if (score > bestScore) {
      bestScore = score;
      bestMove = cell;
    }
  }

  return bestMove;
};

const getAiMove = (newBoard: Player[], difficulty: Difficulty) => {
  if (difficulty === 'easy') return getRandomMove(newBoard);
  if (difficulty === 'hard') return getHardMove(newBoard);

  return getMediumMove(newBoard);
};

export default function Game() {
  const { height, width } = useWindowDimensions();
  const { mode, difficulty: difficultyParam } = useLocalSearchParams();

  const gameMode = getMode(mode);
  const isAiMode = gameMode === 'ai';
  const difficulty = getDifficulty(difficultyParam);

  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<ActivePlayer>('X');
  const [winner, setWinner] = useState<Player>(null);
  const [isDraw, setIsDraw] = useState(false);

  const isSmallScreen = height < 720;
  const horizontalPadding = width < 380 ? 16 : 22;

  const boardSize = Math.min(width - horizontalPadding * 2, isSmallScreen ? 292 : 330);
  const gap = 9;
  const boardPadding = 10;
  const cellSize = (boardSize - boardPadding * 2 - gap * 2) / 3;
  const markSize = cellSize * 0.52;

  const winningLine = useMemo(() => getWinningLine(board), [board]);
  const filledCells = board.filter(Boolean).length;
  const xMoves = board.filter((cell) => cell === 'X').length;
  const oMoves = board.filter((cell) => cell === 'O').length;

  const handleCellPress = (index: number) => {
    if (board[index] || winner || isDraw) return;
    if (isAiMode && currentPlayer === 'O') return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;

    const gameWinner = checkWinner(newBoard);

    setBoard(newBoard);

    if (gameWinner) {
      setWinner(gameWinner);
      return;
    }

    if (!newBoard.includes(null)) {
      setIsDraw(true);
      return;
    }

    setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
  };

  const makeAiMove = useCallback(() => {
    const bestMove = getAiMove(board, difficulty);

    if (bestMove === undefined || winner || isDraw) return;

    const newBoard = [...board];
    newBoard[bestMove] = 'O';

    const gameWinner = checkWinner(newBoard);

    setBoard(newBoard);

    if (gameWinner) {
      setWinner(gameWinner);
      return;
    }

    if (!newBoard.includes(null)) {
      setIsDraw(true);
      return;
    }

    setCurrentPlayer('X');
  }, [board, difficulty, winner, isDraw]);

  useEffect(() => {
    if (isAiMode && currentPlayer === 'O' && !winner && !isDraw) {
      const timer = setTimeout(makeAiMove, 500);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, winner, isDraw, isAiMode, makeAiMove]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setWinner(null);
    setIsDraw(false);
  };

  const getStatusText = () => {
    if (winner) return `${winner} wins the round`;
    if (isDraw) return 'Round ends in a draw';
    if (isAiMode && currentPlayer === 'O') return 'AI is thinking...';

    return `${currentPlayer} to move`;
  };

  const getResultEmoji = () => {
    if (isDraw) return '🤝';
    if (isAiMode && winner === 'O') return '🤖';

    return '🏆';
  };

  const getResultTitle = () => {
    if (isDraw) return 'Draw Game';
    if (isAiMode && winner === 'X') return 'You Win!';
    if (isAiMode && winner === 'O') return 'AI Wins';

    return `Player ${winner} Wins!`;
  };

  const getResultMessage = () => {
    if (isDraw) return 'Nobody won this round. Try again.';
    if (isAiMode && winner === 'X') return 'Great move. You beat the AI.';
    if (isAiMode && winner === 'O') return 'AI found the winning line. Try again.';

    return `Player ${winner} controlled the board.`;
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <View style={styles.modeBadge}>
            <Text style={styles.modeBadgeText}>
              {isAiMode ? `${difficultyLabels[difficulty]} AI` : '2 Player'}
            </Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>
            {isAiMode ? 'Human vs AI' : 'Local Match'}
          </Text>

          <Text style={styles.title}>
            {isAiMode ? 'Vs AI' : '2 Player'}
          </Text>

          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        <View style={styles.scoreRow}>
          <View
            style={[
              styles.playerCard,
              currentPlayer === 'X' && !winner && !isDraw && styles.activeCard,
            ]}
          >
            <Text style={styles.playerLabel}>{isAiMode ? 'You' : 'Player X'}</Text>
            <Text style={[styles.playerMark, styles.xMark]}>X</Text>
            <Text style={styles.playerMoves}>{xMoves} moves</Text>
          </View>

          <View
            style={[
              styles.playerCard,
              currentPlayer === 'O' && !winner && !isDraw && styles.activeCard,
            ]}
          >
            <Text style={styles.playerLabel}>{isAiMode ? 'AI' : 'Player O'}</Text>
            <Text style={[styles.playerMark, styles.oMark]}>O</Text>
            <Text style={styles.playerMoves}>{oMoves} moves</Text>
          </View>
        </View>

        <View
  style={[
    styles.board,
    {
      width: boardSize,
      height: boardSize,
      padding: boardPadding,
    },
  ]}
>
  {[0, 1, 2].map((row) => (
    <View key={row} style={styles.boardRow}>
      {[0, 1, 2].map((col) => {
        const index = row * 3 + col;
        const cell = board[index];
        const isWinningCell = winningLine?.includes(index) ?? false;

        return (
          <Pressable
            key={index}
            onPress={() => handleCellPress(index)}
            style={({ pressed }) => [
              styles.cell,
              {
                width: cellSize,
                height: cellSize,
              },
              isWinningCell && styles.winningCell,
              pressed && !cell && !winner && !isDraw && styles.cellPressed,
            ]}
          >
            <Text
              style={[
                styles.cellText,
                { fontSize: markSize },
                cell === 'X' ? styles.xMark : styles.oMark,
              ]}
            >
              {cell}
            </Text>
          </Pressable>
        );
      })}
    </View>
  ))}
</View>

        <View style={styles.bottomCard}>
          <View>
            <Text style={styles.progressLabel}>Round Progress</Text>
            <Text style={styles.progressValue}>{filledCells}/9 filled</Text>
          </View>

          <Pressable
            onPress={resetGame}
            style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
          >
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal transparent visible={winner !== null || isDraw} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.resultEmoji}>{getResultEmoji()}</Text>
            <Text style={styles.modalTitle}>{getResultTitle()}</Text>
            <Text style={styles.modalMessage}>{getResultMessage()}</Text>

            <Pressable
              onPress={resetGame}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.primaryText}>Play Again</Text>
            </Pressable>

            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryText}>Back Home</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#070B14',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 22,
    paddingTop: 14,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backButton: {
    backgroundColor: '#101827',
    borderColor: '#25324A',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backText: {
    color: '#E5EEF9',
    fontSize: 15,
    fontWeight: '800',
  },
  modeBadge: {
    backgroundColor: '#FACC7A',
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  modeBadgeText: {
    color: '#101827',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 16,
  },
  eyebrow: {
    color: '#7DD3FC',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 42,
    fontWeight: '900',
    marginTop: 5,
  },
  statusText: {
    color: '#A9B4C7',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  playerCard: {
    backgroundColor: '#101827',
    borderColor: '#26344D',
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  activeCard: {
    borderColor: '#FACC7A',
    shadowColor: '#FACC7A',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 7,
  },
  playerLabel: {
    color: '#A9B4C7',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  playerMark: {
    fontSize: 34,
    fontWeight: '900',
    marginTop: 3,
  },
  playerMoves: {
    color: '#7B879D',
    fontSize: 13,
    fontWeight: '800',
  },
  board: {
    alignSelf: 'center',
    backgroundColor: '#101827',
    borderColor: '#26344D',
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  boardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cell: {
    alignItems: 'center',
    backgroundColor: '#080F1E',
    borderColor: '#25324A',
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    marginHorizontal : 3,
  },
  cellPressed: {
    backgroundColor: '#172238',
  },
  winningCell: {
    backgroundColor: '#1B2A44',
    borderColor: '#FACC7A',
  },
  cellText: {
    fontWeight: '900',
  },
  xMark: {
    color: '#60A5FA',
  },
  oMark: {
    color: '#34D399',
  },
  bottomCard: {
    alignItems: 'center',
    backgroundColor: '#101827',
    borderColor: '#26344D',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    padding: 16,
  },
  progressLabel: {
    color: '#7B879D',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  progressValue: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 2,
  },
  resetButton: {
    backgroundColor: '#2563EB',
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  resetText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(3, 7, 18, 0.88)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    alignItems: 'center',
    backgroundColor: '#101827',
    borderColor: '#FACC7A',
    borderRadius: 32,
    borderWidth: 1,
    padding: 28,
    width: '100%',
  },
  resultEmoji: {
    fontSize: 58,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 10,
  },
  modalMessage: {
    color: '#A9B4C7',
    fontSize: 16,
    lineHeight: 23,
    marginTop: 10,
    textAlign: 'center',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 18,
    marginTop: 24,
    padding: 16,
    width: '100%',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  secondaryButton: {
    padding: 16,
  },
  secondaryText: {
    color: '#DCE6F4',
    fontSize: 16,
    fontWeight: '800',
  },
});