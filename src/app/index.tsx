import { router } from 'expo-router';
import { View, Text, TouchableOpacity } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', padding: 24 }}>
      <Text style={{ color: 'white', fontSize: 38, fontWeight: '800', textAlign: 'center' }}>
        Tic Tac Toe
      </Text>

      <Text style={{ color: '#94A3B8', fontSize: 16, textAlign: 'center', marginTop: 10, marginBottom: 40 }}>
        Choose your game mode
      </Text>

      <TouchableOpacity
        onPress={() => router.push('/')}
        style={{ backgroundColor: '#2563EB', padding: 18, borderRadius: 18, marginBottom: 16 }}
      >
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
          2 Player
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push('/')}
        style={{ backgroundColor: '#22C55E', padding: 18, borderRadius: 18 }}
      >
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
          Play vs AI
        </Text>
      </TouchableOpacity>
    </View>
  );
}