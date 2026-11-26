import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

import type { Marker as MarkerData } from '../types';

type MarkerListProps = {
  markers: MarkerData[];
  onMarkerPress: (marker: MarkerData) => void;
};

/**
 * Отрисовывает маркеры на карте. Должен находиться внутри <MapView>.
 * Каждый маркер — кастомный значок с номером метки и счётчиком фото.
 */
function MarkerList({ markers, onMarkerPress }: MarkerListProps) {
  return (
    <>
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          identifier={String(marker.id)}
          coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
          anchor={{ x: 0.5, y: 1 }}
          onPress={(e) => {
            e.stopPropagation();
            onMarkerPress(marker);
          }}
        >
          <MarkerPin number={marker.id} imagesCount={marker.imageCount} />
        </Marker>
      ))}
    </>
  );
}

function MarkerPin({ number, imagesCount }: { number: number; imagesCount: number }) {
  return (
    <View style={styles.wrapper} collapsable={false}>
      <View style={styles.pin}>
        <Text style={styles.pinText}>{number}</Text>
        {imagesCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{imagesCount}</Text>
          </View>
        )}
      </View>
      <View style={styles.tail} />
    </View>
  );
}

const PIN_SIZE = 34;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  pin: {
    width: PIN_SIZE,
    height: PIN_SIZE,
    borderRadius: PIN_SIZE / 2,
    backgroundColor: '#2563eb',
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  tail: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#2563eb',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: '#f97316',
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});

export default memo(MarkerList);
