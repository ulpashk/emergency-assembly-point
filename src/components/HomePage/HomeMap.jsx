"use client";

import { useEffect, useRef, useState } from 'react';
import { useMapInitialization } from '../../hooks/useMapInitialization';
import { usePppnMapLayers } from '../../hooks/usePppnMapLayers';
import CategoryButtons from './CategoryButtons';
import HomeMapLegend from './HomeMapLegend';
import 'maplibre-gl/dist/maplibre-gl.css';

const HomeMap = ({ selectedPPPN, onPPPNSelect }) => {
    const mapContainer = useRef(null);
    const { mapRef } = useMapInitialization(mapContainer);
    
    const [selectedCategory, setSelectedCategory] = useState(1);
    const [geoData, setGeoData] = useState(null);

    useEffect(() => {
        const loadGeoJsonData = async () => {
            try {
                const response = await fetch(`${import.meta.env.BASE_URL}data/reception_points_full_data.geojson`);
                if (!response.ok) {
                    throw new Error('Ошибка загрузки GeoJSON файла');
                }
                const data = await response.json();
                setGeoData(data);
            } catch (error) {
                console.error('Ошибка:', error);
            }
        };
        loadGeoJsonData();
    }, []);

    usePppnMapLayers(mapRef, geoData, selectedCategory, selectedPPPN, onPPPNSelect);

    return (
        <div className="relative w-full h-full">
            <CategoryButtons
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            />

            <div
            className="w-full h-full"
            ref={mapContainer}
            />

            <HomeMapLegend />
        </div>
        );
};

export default HomeMap;