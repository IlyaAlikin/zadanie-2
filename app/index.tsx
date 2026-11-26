import { useRouter, type ErrorBoundaryProps } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ErrorView from '../components/ErrorView';
import AppMap from '../components/Map';
import { errorMessage, useDatabase } from '../contexts/DatabaseContext';
import type { Coordinates, Marker } from '../types';

/** Экран карты: маркеры загружаются из SQLite, долгое нажатие добавляет новый. */
export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getMarkers, addMarker, dataVersion } = useDatabase();

  const [markers, setMarkers] = useState<Marker[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [adding, setAdding] = useState(false);

  // Перечитываем маркеры при старте и после каждого изменения данных (dataVersion).
  useEffect(() => {
    let active = true;
    getMarkers()
      .then((list) => {
        if (!active) return;
        setMarkers(list);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(errorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getMarkers, dataVersion, reloadKey]);

  const handleLongPress = useCallback(
    async (coordinate: Coordinates) => {
      if (adding) return;
      setAdding(true);
      try {
        await addMarker(coordinate.latitude, coordinate.longitude);
      } catch (error) {
        Alert.alert('Не удалось добавить метку', errorMessage(error));
      } finally {
        setAdding(false);
      }
    },
    [addMarker, adding],
  );

  const handleMarkerPress = useCallback(
    (marker: Marker) => {
      try {
        router.push({ pathname: '/marker/[id]', params: { id: String(marker.id) } });
      } catch (error) {
        console.error('Ошибка навигации к маркеру', error);
        Alert.alert('Ошибка навигации', 'Не удалось открыть экран метки. Попробуйте ещё раз.');
      }
    },
    [router],
  );

  let hint: string;
  if (loading) hint = 'Загружаем метки…';
  else if (markers.length === 0) hint = 'Удерживайте палец на карте, чтобы добавить метку';
  else hint = `Меток: ${markers.length} · удерживайте, чтобы добавить ещё`;

  return (
    <View style={styles.container}>
      <AppMap markers={markers} onLongPress={handleLongPress} onMarkerPress={handleMarkerPress} />

      <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
        <View style={styles.hint} pointerEvents="none">
          {(loading || adding) && <ActivityIndicator size="small" color="#fff" />}
          <Text style={styles.hintText}>{adding ? 'Сохраняем метку…' : hint}</Text>
        </View>

        {loadError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>Не удалось загрузить метки: {loadError}</Text>
            <Pressable
              onPress={() => {
                setLoading(true);
                setReloadKey((k) => k + 1);
              }}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={styles.errorAction}>Повторить</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

/** Перехват непредвиденных ошибок рендера экрана карты. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <ErrorView
      title="Что-то пошло не так на экране карты"
      message={error.message}
      actions={[{ label: 'Повторить', onPress: () => void retry() }]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  top: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    gap: 8,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(15,23,42,0.78)',
  },
  hintText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    flexShrink: 1,
  },
  errorBanner: {
    alignSelf: 'stretch',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 6,
  },
  errorText: {
    color: '#991b1b',
    fontSize: 14,
  },
  errorAction: {
    color: '#2563eb',
    fontSize: 15,
    fontWeight: '600',
  },
});
