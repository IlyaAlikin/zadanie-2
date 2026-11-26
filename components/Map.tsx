import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { type LongPressEvent, type Region } from 'react-native-maps';

import type { Coordinates, MapLoadState, Marker as MarkerData } from '../types';
import MarkerList from './MarkerList';

/** Сколько ждём onMapReady, прежде чем считать, что карта не загрузилась. */
const MAP_LOAD_TIMEOUT_MS = 15000;

/** Стартовая область — Пермь. */
export const INITIAL_REGION: Region = {
  latitude: 58.0105,
  longitude: 56.2502,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

type MapProps = {
  markers: MarkerData[];
  onLongPress: (coordinate: Coordinates) => void;
  onMarkerPress: (marker: MarkerData) => void;
};

/**
 * Полноэкранная карта с маркерами.
 * Показывает индикатор загрузки и экран ошибки, если карта не загрузилась.
 */
export default function AppMap({ markers, onLongPress, onMarkerPress }: MapProps) {
  const [loadState, setLoadState] = useState<MapLoadState>('loading');
  // Смена key пересоздаёт MapView при повторной попытке.
  const [attempt, setAttempt] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (loadState !== 'loading') return;
    timeoutRef.current = setTimeout(() => setLoadState('error'), MAP_LOAD_TIMEOUT_MS);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [loadState, attempt]);

  const handleMapReady = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setLoadState('ready');
  }, []);

  const handleRetry = useCallback(() => {
    setLoadState('loading');
    setAttempt((n) => n + 1);
  }, []);

  const handleLongPress = useCallback(
    (event: LongPressEvent) => {
      const { coordinate } = event.nativeEvent;
      onLongPress({ latitude: coordinate.latitude, longitude: coordinate.longitude });
    },
    [onLongPress],
  );

  return (
    <View style={styles.container}>
      <MapView
        key={attempt}
        style={StyleSheet.absoluteFill}
        initialRegion={INITIAL_REGION}
        onMapReady={handleMapReady}
        onLongPress={handleLongPress}
        showsCompass
        showsScale
        toolbarEnabled={false}
      >
        <MarkerList markers={markers} onMarkerPress={onMarkerPress} />
      </MapView>

      {loadState === 'loading' && (
        <View style={styles.overlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.overlayText}>Загрузка карты…</Text>
        </View>
      )}

      {loadState === 'error' && (
        <View style={styles.overlay}>
          <Text style={styles.errorTitle}>Не удалось загрузить карту</Text>
          <Text style={styles.errorText}>
            Проверьте подключение к интернету и попробуйте ещё раз.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
            onPress={handleRetry}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Повторить</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  overlayText: {
    marginTop: 12,
    fontSize: 16,
    color: '#334155',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#b91c1c',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 8,
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2563eb',
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  pressed: {
    opacity: 0.7,
  },
});
