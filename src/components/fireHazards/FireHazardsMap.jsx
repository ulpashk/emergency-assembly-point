import { useRef } from 'react';

import { useMapInitialization } from '../../hooks/useMapInitialization';
import { useFireHazardsLayers } from '../../hooks/useFireHazardsLayers';

const FireHazardsMap = () => {
  const mapContainerRef = useRef(null);

  const {
    mapRef,
    isLoading,
    zoomIn,
    zoomOut,
    resetView,
  } = useMapInitialization(mapContainerRef);

  useFireHazardsLayers({
    mapRef,
  });

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainerRef}
        className="w-full h-full"
      />

      {isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70">
          <span className="text-sm text-gray-500">
            Загрузка карты...
          </span>
        </div>
      )}

      <div className="absolute right-4 top-4 z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={zoomIn}
          className="w-9 h-9 bg-white border border-gray-200 rounded-lg shadow-sm text-lg"
        >
          +
        </button>

        <button
          type="button"
          onClick={zoomOut}
          className="w-9 h-9 bg-white border border-gray-200 rounded-lg shadow-sm text-lg"
        >
          −
        </button>

        <button
          type="button"
          onClick={resetView}
          className="w-9 h-9 bg-white border border-gray-200 rounded-lg shadow-sm text-sm"
        >
          ⟳
        </button>
      </div>
    </div>
  );
};

export default FireHazardsMap;