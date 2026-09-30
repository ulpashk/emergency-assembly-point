import { useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';

export const useMeetingPlacesLayers = ({
  mapRef,
  riskLevel,
}) => {
  const [gridsData, setGridsData] = useState(null);
  const [pppnData, setPppnData] = useState(null);

  useEffect(() => {
    const loadGrids = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/meeting-places-grids.geojson`
        );

        if (!response.ok) {
          throw new Error(
            'Не удалось загрузить meeting-places-grids.geojson'
          );
        }

        const geojson = await response.json();

        setGridsData(geojson);
      } catch (error) {
        console.error(
          'Ошибка загрузки grid мест сбора:',
          error
        );
      }
    };

    loadGrids();
  }, []);

  useEffect(() => {
    const loadPPPN = async () => {
        try {
        const response = await fetch(
            `${import.meta.env.BASE_URL}data/reception_points_from_csv.geojson`
        );

        if (!response.ok) {
            throw new Error(
            'Не удалось загрузить reception_points_from_csv.geojson'
            );
        }

        const geojson = await response.json();

        setPppnData(geojson);
        } catch (error) {
        console.error(
            'Ошибка загрузки ПППН:',
            error
        );
        }
    };

    loadPPPN();
    }, []);

  useEffect(() => {
    const map = mapRef?.current;

    if (!map || !gridsData) return;

    const sourceId = 'meeting-places-grids-source';
    const fillLayerId = 'meeting-places-grids-fill';

    const updateLayers = () => {
      const coverageProperty =
        riskLevel === 'partial'
          ? '10m_coverage_percent'
          : 'dynamic_coverage_percent';

      const orangeThreshold =
        riskLevel === 'partial' ? 68 : 52;

      const redThreshold =
        riskLevel === 'partial' ? 88 : 72;

      const existingSource = map.getSource(sourceId);

      if (existingSource) {
        existingSource.setData(gridsData);
      } else {
        map.addSource(sourceId, {
          type: 'geojson',
          data: gridsData,
        });
      }

      if (!map.getLayer(fillLayerId)) {
        map.addLayer({
          id: fillLayerId,
          type: 'fill',
          source: sourceId,

          paint: {
            'fill-color': [
              'case',
              [
                '>=',
                ['coalesce', ['get', coverageProperty], 0],
                redThreshold,
              ],
              '#ef4444',

              [
                '>=',
                ['coalesce', ['get', coverageProperty], 0],
                orangeThreshold,
              ],
              '#f97316',

              '#22c55e',
            ],

            'fill-opacity': 0.55,
          },
        });
      } else {
        map.setPaintProperty(
          fillLayerId,
          'fill-color',
          [
            'case',

            [
              '>=',
              ['coalesce', ['get', coverageProperty], 0],
              redThreshold,
            ],
            '#ef4444',

            [
              '>=',
              ['coalesce', ['get', coverageProperty], 0],
              orangeThreshold,
            ],
            '#f97316',

            '#22c55e',
          ]
        );
      }
    };

    if (map.isStyleLoaded()) {
      updateLayers();
    } else {
      map.once('load', updateLayers);
    }
  }, [mapRef, gridsData, riskLevel]);

  useEffect(() => {
    const map = mapRef?.current;

    if (!map || !pppnData) return;

    const existingSourceId = 'meeting-places-existing-source';
    const recommendedSourceId = 'meeting-places-recommended-source';

    const existingClusterId = 'meeting-places-existing-clusters';
    const existingClusterCountId = 'meeting-places-existing-cluster-count';
    const existingPointId = 'meeting-places-existing-points';

    const recommendedClusterId = 'meeting-places-recommended-clusters';
    const recommendedClusterCountId = 'meeting-places-recommended-cluster-count';
    const recommendedPointId = 'meeting-places-recommended-points';

    const updatePPPN = () => {
        const riskProperty =
        riskLevel === 'partial'
            ? 'partial_collapse_zone'
            : 'strong_collapse_zone';

        const existingGeojson = {
        type: 'FeatureCollection',
        features: pppnData.features.filter(
            (feature) => !feature.properties?.is_recommended
        ),
        };

        const recommendedGeojson = {
        type: 'FeatureCollection',
        features: pppnData.features.filter(
            (feature) => feature.properties?.is_recommended
        ),
        };

        // =========================
        // EXISTING SOURCE
        // =========================

        if (map.getSource(existingSourceId)) {
        map
            .getSource(existingSourceId)
            .setData(existingGeojson);
        } else {
        map.addSource(existingSourceId, {
            type: 'geojson',
            data: existingGeojson,
            cluster: true,
            clusterMaxZoom: 14,
            clusterRadius: 30,
        });
        }

        // Зеленые кластеры
        if (!map.getLayer(existingClusterId)) {
        map.addLayer({
            id: existingClusterId,
            type: 'circle',
            source: existingSourceId,
            filter: ['has', 'point_count'],

            paint: {
            'circle-color': '#22c55e',

            // 'circle-radius': [
            //     'step',
            //     ['get', 'point_count'],
            //     18,
            //     20,
            //     22,
            //     50,
            //     27,
            //     100,
            //     32,
            // ],
            'circle-radius': 14,

            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
            'circle-opacity': 0.95,
            },
        });
        }

        if (!map.getLayer(existingClusterCountId)) {
        map.addLayer({
            id: existingClusterCountId,
            type: 'symbol',
            source: existingSourceId,
            filter: ['has', 'point_count'],

            layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 11,
            },

            paint: {
            'text-color': '#ffffff',
            },
        });
        }

        if (!map.getLayer(existingPointId)) {
            map.addLayer({
                id: existingPointId,
                type: 'circle',
                source: existingSourceId,
                filter: ['!', ['has', 'point_count']],

                paint: {
                'circle-radius': 7,
                'circle-color': '#22c55e',
                'circle-stroke-color': [
                    'case',
                    [
                        'in',
                        ['get', riskProperty],
                        ['literal', ['red', 'orange']],
                    ],
                    '#ef4444',
                    '#ffffff',
                ],

                'circle-stroke-width': [
                    'case',
                    [
                        'in',
                        ['get', riskProperty],
                        ['literal', ['red', 'orange']],
                    ],
                    3,
                    2,
                ],

                'circle-opacity': 0.95,
                },
            });
        } else {
            map.setPaintProperty(
                existingPointId,
                'circle-stroke-color',
                [
                'case',
                [
                    'in',
                    ['get', riskProperty],
                    ['literal', ['red', 'orange']],
                ],
                '#ef4444',
                '#ffffff',
                ]
            );

            map.setPaintProperty(
                existingPointId,
                'circle-stroke-width',
                [
                    'case',
                    [
                        'in',
                        ['get', riskProperty],
                        ['literal', ['red', 'orange']],
                    ],
                    3,
                    2,
                ]
            );
        }

        if (map.getSource(recommendedSourceId)) {
            map
                .getSource(recommendedSourceId)
                .setData(recommendedGeojson);
        } else {
            map.addSource(recommendedSourceId, {
                type: 'geojson',
                data: recommendedGeojson,
                cluster: true,
                clusterMaxZoom: 14,
                clusterRadius: 30,
            });
        }

        if (!map.getLayer(recommendedClusterId)) {
        map.addLayer({
            id: recommendedClusterId,
            type: 'circle',
            source: recommendedSourceId,
            filter: ['has', 'point_count'],

            paint: {
            'circle-color': '#3b82f6',
            'circle-radius': 14,

            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
            'circle-opacity': 0.95,
            },
        });
        }

        if (!map.getLayer(recommendedClusterCountId)) {
        map.addLayer({
            id: recommendedClusterCountId,
            type: 'symbol',
            source: recommendedSourceId,
            filter: ['has', 'point_count'],

            layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 11,
            },

            paint: {
            'text-color': '#ffffff',
            },
        });
        }

        if (!map.getLayer(recommendedPointId)) {
            map.addLayer({
                id: recommendedPointId,
                type: 'circle',
                source: recommendedSourceId,
                filter: ['!', ['has', 'point_count']],

                paint: {
                'circle-radius': 7,

                // всегда синий
                'circle-color': '#3b82f6',

                // красная граница только при риске
                'circle-stroke-color': [
                    'case',
                    [
                    'in',
                    ['get', riskProperty],
                    ['literal', ['red', 'orange']],
                    ],
                    '#ef4444',
                    '#ffffff',
                ],

                'circle-stroke-width': [
                    'case',
                    [
                    'in',
                    ['get', riskProperty],
                    ['literal', ['red', 'orange']],
                    ],
                    3,
                    2,
                ],

                'circle-opacity': 0.95,
                },
            });
        } else {
            map.setPaintProperty(
                recommendedPointId,
                'circle-stroke-color',
                [
                'case',
                [
                    'in',
                    ['get', riskProperty],
                    ['literal', ['red', 'orange']],
                ],
                '#ef4444',
                '#ffffff',
                ]
            );

            map.setPaintProperty(
                recommendedPointId,
                'circle-stroke-width',
                [
                'case',
                [
                    'in',
                    ['get', riskProperty],
                    ['literal', ['red', 'orange']],
                ],
                3,
                2,
                ]
            );
        }

        [
        existingClusterId,
        existingClusterCountId,
        existingPointId,
        recommendedClusterId,
        recommendedClusterCountId,
        recommendedPointId,
        ].forEach((layerId) => {
        if (map.getLayer(layerId)) {
            map.moveLayer(layerId);
        }
        });
    };

    // Если слои уже существуют — обновляем их сразу.
    // Не ждём повторного события load.
    if (
    map.getLayer(existingPointId) ||
    map.getLayer(recommendedPointId)
    ) {
    updatePPPN();
    return;
    }

    // Только при первом создании ждём загрузку style
    if (map.isStyleLoaded()) {
    updatePPPN();
    } else {
    map.once('load', updatePPPN);
    }
    }, [mapRef, pppnData, riskLevel]);

    useEffect(() => {
        const map = mapRef?.current;

        if (!map) return;

        const handleClusterClick = (
            e,
            layerId,
            sourceId
        ) => {
            const features = map.queryRenderedFeatures(
            e.point,
            {
                layers: [layerId],
            }
            );

            if (!features.length) return;

            const clusterId =
            features[0].properties.cluster_id;

            const source = map.getSource(sourceId);

            source.getClusterExpansionZoom(
            clusterId,
            (err, zoom) => {
                if (err) return;

                map.easeTo({
                center:
                    features[0].geometry.coordinates,
                zoom,
                });
            }
            );
        };

        const existingHandler = (e) =>
            handleClusterClick(
            e,
            'meeting-places-existing-clusters',
            'meeting-places-existing-source'
            );

        const recommendedHandler = (e) =>
            handleClusterClick(
            e,
            'meeting-places-recommended-clusters',
            'meeting-places-recommended-source'
            );

        map.on(
            'click',
            'meeting-places-existing-clusters',
            existingHandler
        );

        map.on(
            'click',
            'meeting-places-recommended-clusters',
            recommendedHandler
        );

        return () => {
            map.off(
            'click',
            'meeting-places-existing-clusters',
            existingHandler
            );

            map.off(
            'click',
            'meeting-places-recommended-clusters',
            recommendedHandler
            );
        };
    }, [mapRef]);

    useEffect(() => {
        const map = mapRef?.current;

        if (!map) return;

        let popup = null;

        const getDisplayName = (props) => {
            const name = props?.name?.trim?.();

            if (
            name &&
            name !== 'N/A' &&
            name !== 'NA' &&
            name !== 'Неизвестно'
            ) {
            return name;
            }

            const category = props?.category?.trim?.();

            if (
            category &&
            category !== 'N/A' &&
            category !== 'Неизвестно'
            ) {
            return category;
            }

            return 'Учебные учреждения';
        };

        const buildPopupHtml = (props) => {
            const title = getDisplayName(props);

            const typeLabel = props?.is_recommended
            ? 'Рекомендуемый ПППН'
            : 'Существующий ПППН';

            const typeColor = props?.is_recommended
            ? '#2563eb'
            : '#16a34a';

            return `
            <div style="
                min-width: 250px;
                max-width: 290px;
                font-family: Inter, sans-serif;
                color: #1f2937;
            ">
                <div style="
                background: ${typeColor};
                color: white;
                font-weight: 600;
                font-size: 14px;
                padding: 10px 14px;
                margin: -16px -16px 14px -16px;
                border-radius: 14px 14px 0 0;
                ">
                ${typeLabel}
                </div>

                <div style="font-size: 14px; font-weight: 700; line-height: 1.35; margin-bottom: 8px;">
                ${title}
                </div>

                <div style="font-size: 13px; color: #6b7280; margin-bottom: 14px;">
                📍 ${props?.address || 'Адрес не указан'}
                </div>

                <div style="
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
                margin-bottom: 14px;
                ">
                <div style="
                    background: #eff6ff;
                    border: 1px solid #bfdbfe;
                    border-radius: 12px;
                    padding: 10px 8px;
                    text-align: center;
                ">
                    <div style="font-size: 18px; font-weight: 700; color: #1d4ed8;">
                    ${props?.floors ?? 1}
                    </div>
                    <div style="font-size: 12px; color: #2563eb;">
                    этажей
                    </div>
                </div>

                <div style="
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    border-radius: 12px;
                    padding: 10px 8px;
                    text-align: center;
                ">
                    <div style="font-size: 18px; font-weight: 700; color: #166534;">
                    ${props?.seats ?? 0}
                    </div>
                    <div style="font-size: 12px; color: #16a34a;">
                    мест
                    </div>
                </div>

                <div style="
                    background: #fff7ed;
                    border: 1px solid #fed7aa;
                    border-radius: 12px;
                    padding: 10px 8px;
                    text-align: center;
                ">
                    <div style="font-size: 18px; font-weight: 700; color: #c2410c;">
                    ${props?.beds ?? 0}
                    </div>
                    <div style="font-size: 12px; color: #ea580c;">
                    кроватей
                    </div>
                </div>
                </div>

                <div style="
                background: #f5f3ff;
                border: 1px solid #ddd6fe;
                border-radius: 12px;
                padding: 12px;
                text-align: center;
                font-size: 13px;
                font-weight: 600;
                color: #7c3aed;
                ">
                ${props?.category || 'Учебные учреждения'}
                </div>
            </div>
            `;
        };

        const handlePointPopup = (e) => {
            if (!e.features?.length) return;

            const feature = e.features[0];
            const props = feature.properties || {};
            const coordinates = feature.geometry.coordinates.slice();

            if (popup) {
            popup.remove();
            }

            popup = new maplibregl.Popup({
            closeButton: true,
            closeOnClick: true,
            offset: 12,
            maxWidth: '320px',
            className: 'meeting-places-popup',
            })
            .setLngLat(coordinates)
            .setHTML(buildPopupHtml(props))
            .addTo(map);
        };

        map.on(
            'click',
            'meeting-places-existing-points',
            handlePointPopup
        );

        map.on(
            'click',
            'meeting-places-recommended-points',
            handlePointPopup
        );

        return () => {
            map.off(
            'click',
            'meeting-places-existing-points',
            handlePointPopup
            );

            map.off(
            'click',
            'meeting-places-recommended-points',
            handlePointPopup
            );

            if (popup) {
            popup.remove();
            }
        };
        }, [mapRef]);

        useEffect(() => {
            const map = mapRef?.current;

            if (!map) return;

            const pointLayers = [
                'meeting-places-existing-points',
                'meeting-places-recommended-points',
            ];

            const handleMouseEnter = () => {
                map.getCanvas().style.cursor = 'pointer';
            };

            const handleMouseLeave = () => {
                map.getCanvas().style.cursor = '';
            };

            pointLayers.forEach((layerId) => {
                map.on(
                'mouseenter',
                layerId,
                handleMouseEnter
                );

                map.on(
                'mouseleave',
                layerId,
                handleMouseLeave
                );
            });

            return () => {
                pointLayers.forEach((layerId) => {
                map.off(
                    'mouseenter',
                    layerId,
                    handleMouseEnter
                );

                map.off(
                    'mouseleave',
                    layerId,
                    handleMouseLeave
                );
                });
            };
            }, [mapRef]);
        
};