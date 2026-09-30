import { useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';

const getDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const useFilterMapLayers = (mapRef, filteredPPPN, selectedPPPN, nearbyRoutes, onPPPNSelect) => {
  const [gridsBaseData, setGridsBaseData] = useState(null);

  useEffect(() => {
    const loadGrids = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/fire_grids.geojson`);
        if (response.ok) {
          const data = await response.json();
          setGridsBaseData(data);
        }
      } catch (e) {
        console.error('Ошибка загрузки fire_grids.geojson:', e);
      }
    };
    loadGrids();
  }, []);

  useEffect(() => {
    if (!mapRef || !mapRef.current || !gridsBaseData || !filteredPPPN) return;

    const map = mapRef.current;

    const updateLayers = () => {
      const pppnFeatures = filteredPPPN.map((item) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [item.longitude, item.latitude] 
        },
        properties: { ...item }
      }));

      const existingFeatures = pppnFeatures.filter(f => f.properties.type === 'Существующий');
      const recommendedFeatures = pppnFeatures.filter(f => f.properties.type === 'Рекомендуемый');

      const existingGeojson = { type: 'FeatureCollection', features: existingFeatures };
      const recommendedGeojson = { type: 'FeatureCollection', features: recommendedFeatures };

      const selectedGeojson = {
        type: 'FeatureCollection',
        features: selectedPPPN ? [{
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [selectedPPPN.longitude, selectedPPPN.latitude] },
          properties: { ...selectedPPPN }
        }] : []
      };

      const gridsGeojson = { ...gridsBaseData };
      gridsGeojson.features = gridsGeojson.features.map((grid) => {
        let coords = [];
        if (grid.geometry && grid.geometry.type === 'Polygon') coords = grid.geometry.coordinates[0];
        else if (grid.geometry && grid.geometry.type === 'MultiPolygon') coords = grid.geometry.coordinates[0][0];

        if (coords.length > 0) {
          const centerLat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
          const centerLng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;

          let hasNearbyPPPN = false;
          for (let i = 0; i < pppnFeatures.length; i++) {
            const [pLng, pLat] = pppnFeatures[i].geometry.coordinates;
            if (getDistance(centerLat, centerLng, pLat, pLng) <= 1200) {
              hasNearbyPPPN = true;
              break;
            }
          }
          grid.properties.isAccessible = hasNearbyPPPN;
        }
        return grid;
      });

      if (map.getSource && map.getSource('filter-existing-source')) {
        map.getSource('filter-existing-source').setData(existingGeojson);
        map.getSource('filter-recommended-source').setData(recommendedGeojson);
        
        if (map.getSource('filter-selected-source')) {
            map.getSource('filter-selected-source').setData(selectedGeojson);
        }
        
        if (map.getSource('filter-grids-source')) {
          map.getSource('filter-grids-source').setData(gridsGeojson);
        }
        return;
      }

      try {
        if (!map.getSource('filter-grids-source')) {
          map.addSource('filter-grids-source', { type: 'geojson', data: gridsGeojson });
          map.addLayer({
            id: 'filter-grids-layer',
            type: 'fill',
            source: 'filter-grids-source',
            paint: {
              'fill-color': ['case', ['==', ['get', 'isAccessible'], true], '#1bae51', '#c13636'],
              'fill-opacity': 0.4,
            },
          });
        }

        if (!map.getSource('filter-existing-source')) {
          map.addSource('filter-existing-source', {
            type: 'geojson',
            data: existingGeojson,
            cluster: true,
            clusterMaxZoom: 14,
            clusterRadius: 30,
          });

          map.addLayer({
            id: 'filter-existing-clusters',
            type: 'circle',
            source: 'filter-existing-source',
            filter: ['has', 'point_count'],
            paint: {
              'circle-radius': 14,
              'circle-color': '#22c55e',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#ffffff',
            },
          });

          map.addLayer({
            id: 'filter-existing-cluster-count',
            type: 'symbol',
            source: 'filter-existing-source',
            filter: ['has', 'point_count'],
            layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11 },
            paint: { 'text-color': '#ffffff' },
          });

          map.addLayer({
            id: 'filter-existing-points',
            type: 'circle',
            source: 'filter-existing-source',
            filter: ['!', ['has', 'point_count']],
            paint: {
              'circle-radius': 7,
              'circle-color': '#22c55e',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#ffffff',
            },
          });
        }

        if (!map.getSource('filter-recommended-source')) {
          map.addSource('filter-recommended-source', {
            type: 'geojson',
            data: recommendedGeojson,
            cluster: true,
            clusterMaxZoom: 14,
            clusterRadius: 30,
          });

          map.addLayer({
            id: 'filter-recommended-clusters',
            type: 'circle',
            source: 'filter-recommended-source',
            filter: ['has', 'point_count'],
            paint: {
              'circle-radius': 14,
              'circle-color': '#3b82f6',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#ffffff',
            },
          });

          map.addLayer({
            id: 'filter-recommended-cluster-count',
            type: 'symbol',
            source: 'filter-recommended-source',
            filter: ['has', 'point_count'],
            layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11 },
            paint: { 'text-color': '#ffffff' },
          });

          map.addLayer({
            id: 'filter-recommended-points',
            type: 'circle',
            source: 'filter-recommended-source',
            filter: ['!', ['has', 'point_count']],
            paint: {
              'circle-radius': 7,
              'circle-color': '#3b82f6',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#ffffff',
            },
          });
        }

        if (!map.getSource('filter-selected-source')) {
          map.addSource('filter-selected-source', {
            type: 'geojson',
            data: selectedGeojson,
          });

          map.addLayer({
            id: 'filter-selected-halo',
            type: 'circle',
            source: 'filter-selected-source',
            paint: {
              'circle-radius': 14,
              'circle-color': 'transparent',
              'circle-stroke-width': 3,
              'circle-stroke-color': '#ef4444',
            },
          });
        }

        const handlePointClick = (e) => {
          if (!e.features || !e.features.length) return;

          const feature = e.features[0];
          const props = feature.properties;

          const [lng, lat] =
            feature.geometry.coordinates;

          const selectedItem = {
            ...props,

            id: props.id,

            longitude:
              Number(props.longitude) || lng,

            latitude:
              Number(props.latitude) || lat,

            coordinates: [
              Number(props.latitude) || lat,
              Number(props.longitude) || lng,
            ],

            seats:
              Number(props.seats) || 0,

            beds:
              Number(props.beds) || 0,

            floors:
              Number(props.floors) || 1,
          };

          console.log(
            'Выбран ПППН с карты:',
            selectedItem
          );

          if (onPPPNSelect) {
            onPPPNSelect(selectedItem);
          }
        };

        map.on('click', 'filter-existing-points', handlePointClick);
        map.on('click', 'filter-recommended-points', handlePointClick);

        const handleClusterClick = (e, layerId, sourceId) => {
          const features = map.queryRenderedFeatures(e.point, { layers: [layerId] });
          if (!features || !features.length) return;
          const clusterId = features[0].properties.cluster_id;
          map.getSource(sourceId).getClusterExpansionZoom(clusterId, (err, zoom) => {
            if (err) return;
            map.easeTo({ center: features[0].geometry.coordinates, zoom });
          });
        };

        map.on('click', 'filter-existing-clusters', (e) => handleClusterClick(e, 'filter-existing-clusters', 'filter-existing-source'));
        map.on('click', 'filter-recommended-clusters', (e) => handleClusterClick(e, 'filter-recommended-clusters', 'filter-recommended-source'));

        const setPointer = () => { if (map.getCanvas) map.getCanvas().style.cursor = 'pointer'; };
        const resetCur = () => { if (map.getCanvas) map.getCanvas().style.cursor = ''; };

        [
          'filter-existing-points', 'filter-recommended-points', 
          'filter-existing-clusters', 'filter-recommended-clusters'
        ].forEach((layerId) => {
          if (map.getLayer && map.getLayer(layerId)) {
            map.on('mouseenter', layerId, setPointer);
            map.on('mouseleave', layerId, resetCur);
          }
        });

      } catch (err) {
        console.error('Ошибка добавления слоев:', err);
      }
    };

    if (map.loaded && map.loaded()) {
      updateLayers();
    } else if (map.isStyleLoaded && map.isStyleLoaded()) {
      updateLayers();
    } else {
      map.once('load', updateLayers);
    }
  }, [mapRef, filteredPPPN, gridsBaseData]);

  useEffect(() => {
    const map = mapRef?.current;

    if (!map) {
      return;
    }

    const routeFeatures = (nearbyRoutes ?? [])
      .flatMap((group) => group.routes ?? [])
      .filter(
        (feature) =>
          feature?.type === 'Feature' &&
          feature?.geometry?.type === 'LineString'
      );

    const routesGeojson = {
      type: 'FeatureCollection',
      features: routeFeatures,
    };

    const existingSource = map.getSource('filter-routes-source');

    if (existingSource) {
      existingSource.setData(routesGeojson);
      if (
        map.getLayer('filter-routes-layer') &&
        map.getLayer('filter-existing-clusters')
      ) {
        map.moveLayer(
          'filter-routes-layer',
          'filter-existing-clusters'
        );
      } else if (map.getLayer('filter-routes-layer')) {
        map.moveLayer('filter-routes-layer');
      }
      return;
    }

    const createRouteLayer = () => {
      if (map.getSource('filter-routes-source')) {
        map.getSource('filter-routes-source').setData(routesGeojson);
        return;
      }

      map.addSource('filter-routes-source', {
        type: 'geojson',
        data: routesGeojson,
      });

      map.addLayer({
        id: 'filter-routes-layer',
        type: 'line',
        source: 'filter-routes-source',

        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },

        paint: {
          'line-color': '#FFD600',
          'line-width': 6,
          'line-opacity': 1,
        },
      });

      if (map.getLayer('filter-existing-clusters')) {
        map.moveLayer(
          'filter-routes-layer',
          'filter-existing-clusters'
        );
      }
    };

    if (map.isStyleLoaded()) {
      createRouteLayer();
    } else {
      map.once('styledata', createRouteLayer);
    }
  }, [nearbyRoutes]);

  useEffect(() => {
    if (!mapRef || !mapRef.current) return;
    const map = mapRef.current;

    const selectedGeojson = {
        type: 'FeatureCollection',
        features: selectedPPPN ? [{
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [selectedPPPN.longitude, selectedPPPN.latitude] },
          properties: { ...selectedPPPN }
        }] : []
    };

    if (map.getSource && map.getSource('filter-selected-source')) {
        map.getSource('filter-selected-source').setData(selectedGeojson);
    }

    if (selectedPPPN) {
        map.flyTo({ 
            center: [selectedPPPN.longitude, selectedPPPN.latitude], 
            zoom: 15, 
            duration: 1000 
        });
    }
  }, [selectedPPPN, mapRef]);
};