import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type GameOption = {
  accent: string;
  label: string;
  route: Href;
  subtitle: string;
};

const gameOptions: GameOption[] = [
  {
    accent: '#F2C879',
    label: '2 Player',
    route: '/game?mode=twoPlayer',
    subtitle: 'Same-device local match',
  },
  {
    accent: '#60A5FA',
    label: 'Vs AI Easy',
    route: '/game?mode=ai&difficulty=easy',
    subtitle: 'Random, relaxed moves',
  },
  {
    accent: '#34D399',
    label: 'Vs AI Medium',
    route: '/game?mode=ai&difficulty=medium',
    subtitle: 'Win, block, center, corner',
  },
  {
    accent: '#F87171',
    label: 'Vs AI Hard',
    route: '/game?mode=ai&difficulty=hard',
    subtitle: 'Unbeatable minimax',
  },
];

export default function Home() {
  const { height } = useWindowDimensions();
  const isCompact = height < 700;

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.content, isCompact && styles.compactContent]}>
        <View style={styles.header}>
          <Text style={[styles.title, isCompact && styles.compactTitle]}>Tic Tac Toe</Text>
          <Text style={styles.subtitle}>Choose your match and take the center.</Text>
        </View>

        <View style={styles.menu}>
          {gameOptions.map((option) => (
            <Pressable
              key={option.label}
              onPress={() => router.push(option.route)}
              style={({ pressed }) => [
                styles.option,
                { borderLeftColor: option.accent },
                pressed && styles.pressed,
              ]}
            >
              <View>
                <Text style={styles.optionLabel}>{option.label}</Text>
                <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
              </View>
              <View style={[styles.optionSignal, { backgroundColor: option.accent }]}>
                <Text style={styles.optionSignalText}>{'>'}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#080D17',
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
  },
  compactContent: {
    padding: 18,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  eyebrow: {
    color: '#F2C879',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 0,
    marginTop: 8,
    textAlign: 'center',
  },
  compactTitle: {
    fontSize: 38,
  },
  subtitle: {
    color: '#A9B4C7',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginTop: 10,
    textAlign: 'center',
  },
  menu: {
    gap: 12,
  },
  option: {
    alignItems: 'center',
    backgroundColor: '#101827',
    borderColor: '#263246',
    borderLeftWidth: 5,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 78,
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 6,
  },
  optionLabel: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
  },
  optionSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  optionSignal: {
    alignItems: 'center',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  optionSignalText: {
    color: '#09111F',
    fontSize: 18,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
