import { PlacePin } from '@/shared/components';
import {
  NaverMapMarkerOverlay,
  NaverMapView,
  type NaverMapViewRef,
} from '@mj-studio/react-native-naver-map';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import MapLocationPin from './MapLocationPin';
import type { MapCanvasProps } from './MapCanvas';

export default function MapCanvas({
  point,
  onSelect,
  preview = false,
  placeDetail = false,
  showCenterPin = true,
  initialZoom = 15,
  onZoomChange,
  centerSelection = false,
  onCameraMove,
}: MapCanvasProps) {
  const map = useRef<NaverMapViewRef>(null);
  const [initialCamera] = useState(() => ({ ...point, zoom: initialZoom }));
  const cameraCenter = useRef(point);
  useEffect(() => {
    if (
      preview ||
      (centerSelection &&
        (cameraCenter.current.latitude !== point.latitude ||
          cameraCenter.current.longitude !== point.longitude))
    )
      map.current?.animateCameraTo({
        latitude: point.latitude,
        longitude: point.longitude,
        duration: 200,
      });
  }, [preview, centerSelection, point.latitude, point.longitude]);
  return (
    <View style={{ flex: 1 }} pointerEvents={preview ? 'none' : 'auto'}>
      <NaverMapView
        ref={map}
        style={{ flex: 1 }}
        initialCamera={initialCamera}
        isShowZoomControls={false}
        onCameraChanged={(camera) => {
          cameraCenter.current = { latitude: camera.latitude, longitude: camera.longitude };
          if (centerSelection && camera.reason === 'Gesture') onCameraMove?.();
          if (camera.zoom === undefined) return;
          onZoomChange?.(camera.zoom);
        }}
        onCameraIdle={
          centerSelection
            ? (camera) => {
                const coordinate = { latitude: camera.latitude, longitude: camera.longitude };
                cameraCenter.current = coordinate;
                onSelect?.(coordinate);
              }
            : undefined
        }
        isScrollGesturesEnabled={!preview}
        isZoomGesturesEnabled={!preview}
        isTiltGesturesEnabled={!preview}
        isRotateGesturesEnabled={!preview}
        isStopGesturesEnabled={!preview}
        onTapMap={onSelect}
        onTapSymbol={(symbol) => onSelect?.(symbol)}
      >
        {!centerSelection && !preview && (
          <NaverMapMarkerOverlay
            latitude={point.latitude}
            longitude={point.longitude}
            width={placeDetail ? 36 : 56}
            height={placeDetail ? 45 : 56}
            anchor={{ x: 0.5, y: 1 }}
          >
            {placeDetail ? <PlacePin variant="marker" /> : <MapLocationPin />}
          </NaverMapMarkerOverlay>
        )}
      </NaverMapView>
      {showCenterPin && preview && <PlacePin variant="preview" centered />}
      {showCenterPin && centerSelection && !preview && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 56,
            height: 56,
            transform: [{ translateX: -28 }, { translateY: -56 }],
          }}
        >
          <MapLocationPin />
        </View>
      )}
    </View>
  );
}
