import React, { useRef } from 'react';
import { useMapInitialization } from '../../hooks/useMapInitialization';
import { useMeetingPlacesLayers } from '../../hooks/useMeetingPlacesLayers';

const MeetingPlacesMap = ({ riskLevel }) => {
  const mapContainerRef = useRef(null);

  const {
    mapRef,
    isLoading,
    zoomIn,
    zoomOut,
    resetView,
  } = useMapInitialization(mapContainerRef);

  useMeetingPlacesLayers({
    mapRef,
    riskLevel,
  });

  console.log('MAP riskLevel:', riskLevel);
  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainerRef}
        className="w-full h-full"
      />

      {isLoading && (
        <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-20">
          <div className="text-sm text-gray-600">
            Загрузка карты...
          </div>
        </div>
      )}

      <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
        <button
          onClick={zoomIn}
          className="w-9 h-9 bg-white rounded-lg shadow border border-gray-200"
        >
          +
        </button>

        <button
          onClick={zoomOut}
          className="w-9 h-9 bg-white rounded-lg shadow border border-gray-200"
        >
          −
        </button>

        <button
          onClick={resetView}
          className="w-9 h-9 bg-white rounded-lg shadow border border-gray-200 text-sm"
          title="Сбросить вид"
        >
          ⟳
        </button>
      </div>
    </div>
  );
};

export default MeetingPlacesMap;