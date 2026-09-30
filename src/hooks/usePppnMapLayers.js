import { useEffect } from 'react';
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

export const usePppnMapLayers = (mapRef, geoData, selectedCategory, selectedPPPN, onPPPNSelect) => {
  useEffect(() => {
    if (!mapRef.current || !geoData) return;

    const map = mapRef.current;

    const initMapLayers = async () => {
      const catName = `Категория ${selectedCategory}`;

      const filteredFeatures = geoData.features.filter(
        (feature) => feature.properties.category_new === catName
      );

      const filteredGeojson = {
        type: 'FeatureCollection',
        features: filteredFeatures,
      };

      let gridsGeojson = { type: 'FeatureCollection', features: [] };
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/fire_grids.geojson`);
        if (response.ok) {
          const gridsData = await response.json();
          
          gridsData.features = gridsData.features.map(grid => {
            let coords = [];
            if (grid.geometry.type === 'Polygon') {
              coords = grid.geometry.coordinates[0];
            } else if (grid.geometry.type === 'MultiPolygon') {
              coords = grid.geometry.coordinates[0][0];
            }

            if (coords.length > 0) {
              const centerLat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
              const centerLng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;

              let hasNearbyPPPN = false;
              for (const pppn of filteredFeatures) {
                const [pLng, pLat] = pppn.geometry.coordinates;
                if (getDistance(centerLat, centerLng, pLat, pLng) <= 1200) {
                  hasNearbyPPPN = true;
                  break;
                }
              }
              grid.properties.isAccessible = hasNearbyPPPN;
            }
            return grid;
          });

          gridsGeojson = gridsData;
        }
      } catch (e) {
        console.error('Ошибка загрузки fire_grids.geojson:', e);
      }

      if (map.getSource('grids-source')) {
        map.getSource('grids-source').setData(gridsGeojson);
        map.getSource('pppn-source').setData(filteredGeojson);
        return;
      }

      map.addSource('grids-source', {
        type: 'geojson',
        data: gridsGeojson,
      });

      map.addLayer({
        id: 'grids-layer',
        type: 'fill',
        source: 'grids-source',
        paint: {
          'fill-color': [
            'case',
            ['==', ['get', 'isAccessible'], true],
            '#1bae51',
            '#c13636'
          ],
          'fill-opacity': 0.4,
        },
      });

      map.addSource('pppn-source', {
        type: 'geojson',
        data: filteredGeojson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 30,
      });

      map.addLayer({
        id: 'pppn-clusters',
        type: 'circle',
        source: 'pppn-source',
        filter: ['has', 'point_count'],
        paint: {
          'circle-radius': 12,
          'circle-color': '#f97316',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      });

      map.addLayer({
        id: 'pppn-cluster-count',
        type: 'symbol',
        source: 'pppn-source',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-size': 10,
        },
        paint: {
          'text-color': '#ffffff',
        },
      });

      map.addLayer({
        id: 'pppn-circles',
        type: 'circle',
        source: 'pppn-source',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-radius': 8,
          'circle-color': '#f97316',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      });

      map.on('click', 'pppn-circles', (e) => {
        const feature = e.features[0];
        const props = feature.properties;
        const coords = feature.geometry.coordinates;

        if (onPPPNSelect) {
          onPPPNSelect({
            name: props.name,
            address: props.address,
            seats: props.seats,
            beds: props.beds,
            coordinates: [coords[1], coords[0]]
          });
        }

        const popupHtml = `
          <div
            style="
              min-width: 260px;
              max-width: 320px;
              font-family: Inter, sans-serif;
              color: #374151;
            "
          >
            <div
              style="
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 12px;
              "
            >
              

              <div
                style="
                  font-size: 14px;
                  font-weight: 600;
                  color: #ea580c;
                "
              >
                ${props.category_new || `Категория ${selectedCategory}`}
              </div>
            </div>

            <div
              style="
                display: flex;
                flex-direction: column;
                gap: 6px;
                font-size: 13px;
                line-height: 1.4;
              "
            >
              <div>
                <span style="font-weight: 600; color: #111827;">
                  Название:
                </span>
                ${props.name || 'Не указано'}
              </div>

              <div>
                <span style="font-weight: 600; color: #111827;">
                  Адрес:
                </span>
                ${props.address || 'Не указано'}
              </div>

              <div>
                <span style="font-weight: 600; color: #111827;">
                  Категория:
                </span>
                ${props.category || 'Не указано'}
              </div>

              <div>
                <span style="font-weight: 600; color: #111827;">
                  Вместимость:
                </span>
                ${props.seats || 0} мест
              </div>

              <div>
                <span style="font-weight: 600; color: #111827;">
                  Сейсм. оценка:
                </span>
                ${props.seismic_eval || 'Неизвестно'}
              </div>

              <div>
                <span style="font-weight: 600; color: #111827;">
                  Общественный:
                </span>
                ${props.public_object || 'Неизвестно'}
              </div>
            </div>
          </div>
        `;

        new maplibregl.Popup({
          closeButton: true,
          closeOnClick: true,
          offset: 14,
          maxWidth: '340px',
          className: 'home-pppn-popup',
        })
          .setLngLat(coords)
          .setHTML(popupHtml)
          .addTo(map);
      });

      map.on('click', 'pppn-clusters', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['pppn-clusters'] });
        const clusterId = features[0].properties.cluster_id;
        map.getSource('pppn-source').getClusterExpansionZoom(clusterId, (err, zoom) => {
          if (err) return;
          map.easeTo({ center: features[0].geometry.coordinates, zoom });
        });
      });

      const setPointer = () => { map.getCanvas().style.cursor = 'pointer'; };
      const resetCur = () => { map.getCanvas().style.cursor = ''; };

      ['pppn-circles', 'pppn-clusters', 'grids-layer'].forEach(layer => {
        map.on('mouseenter', layer, setPointer);
        map.on('mouseleave', layer, resetCur);
      });
    };

    if (map.isStyleLoaded()) {
      initMapLayers();
    } else {
      map.once('load', initMapLayers);
    }
  }, [selectedCategory, geoData, mapRef]);

  useEffect(() => {
    if (!mapRef.current || !selectedPPPN) return;
    const [lat, lng] = selectedPPPN.coordinates;
    mapRef.current.flyTo({
      center: [lng, lat],
      zoom: 15,
      duration: 1000
    });
  }, [selectedPPPN, mapRef]);
};