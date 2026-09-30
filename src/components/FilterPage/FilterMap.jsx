"use client";

import { useRef } from 'react';
import { useMapInitialization } from '../../hooks/useMapInitialization';
import { useFilterMapLayers } from '../../hooks/useFilterMapLayers';
import FilterMapLegend from './FilterMapLegend';
import 'maplibre-gl/dist/maplibre-gl.css';

const FilterMap = ({ filteredPPPN, selectedPPPN, nearbyRoutes, onPPPNSelect }) => {
    const mapContainer = useRef(null);
    const { mapRef } = useMapInitialization(mapContainer);
    useFilterMapLayers(mapRef, filteredPPPN, selectedPPPN, nearbyRoutes, onPPPNSelect);

    return (
        <div className="relative w-full h-full">
            <div className="w-full h-full" ref={mapContainer} />
            {!selectedPPPN && (
                <FilterMapLegend />
            )}
        </div>
    );
};

export default FilterMap;