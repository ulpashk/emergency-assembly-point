import { useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { buffer } from '@turf/turf';

const calculateDistance = (
  lat1,
  lng1,
  lat2,
  lng2
) => {
  const R = 6371000;

  const toRad = (value) =>
    (value * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;

  const c =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return R * c;
};

const calculateDistanceToLineSegment = (
  pLat,
  pLng,
  lat1,
  lng1,
  lat2,
  lng2
) => {
  // Переводим координаты приблизительно в метры
  // относительно точки ПППН

  const metersPerDegreeLat = 111320;

  const metersPerDegreeLng =
    111320 *
    Math.cos(
      (pLat * Math.PI) / 180
    );

  const px = 0;
  const py = 0;

  const x1 =
    (lng1 - pLng) *
    metersPerDegreeLng;

  const y1 =
    (lat1 - pLat) *
    metersPerDegreeLat;

  const x2 =
    (lng2 - pLng) *
    metersPerDegreeLng;

  const y2 =
    (lat2 - pLat) *
    metersPerDegreeLat;

  const dx = x2 - x1;
  const dy = y2 - y1;

  const lengthSquared =
    dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.sqrt(
      x1 * x1 + y1 * y1
    );
  }

  let t =
    ((px - x1) * dx +
      (py - y1) * dy) /
    lengthSquared;

  t = Math.max(0, Math.min(1, t));

  const nearestX =
    x1 + t * dx;

  const nearestY =
    y1 + t * dy;

  return Math.sqrt(
    nearestX * nearestX +
      nearestY * nearestY
  );
};

const calculateMinDistanceToSelFlows = (
  lat,
  lng,
  selFlowsData
) => {
  let minDistance = Infinity;

  if (!selFlowsData?.features) {
    return minDistance;
  }

  selFlowsData.features.forEach(
    (flow) => {
      if (
        !flow.geometry ||
        flow.geometry.type !== 'LineString'
      ) {
        return;
      }

      const coordinates =
        flow.geometry.coordinates;

      // Расстояние до точек линии
      coordinates.forEach(
        ([flowLng, flowLat]) => {
          const distance =
            calculateDistance(
              lat,
              lng,
              flowLat,
              flowLng
            );

          minDistance = Math.min(
            minDistance,
            distance
          );
        }
      );

      // Расстояние до сегментов
      for (
        let i = 0;
        i < coordinates.length - 1;
        i++
      ) {
        const [lng1, lat1] =
          coordinates[i];

        const [lng2, lat2] =
          coordinates[i + 1];

        const distance =
          calculateDistanceToLineSegment(
            lat,
            lng,
            lat1,
            lng1,
            lat2,
            lng2
          );

        minDistance = Math.min(
          minDistance,
          distance
        );
      }
    }
  );

  return minDistance;
};

export const useSelFlowsLayers = ({
  mapRef,
}) => {
  const [selFlowsData, setSelFlowsData] = useState(null);
  const [pppnData, setPppnData] = useState(null);
  const [selFlowsBufferData, setSelFlowsBufferData] = useState(null);

  useEffect(() => {
    const loadSelFlows = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/sel_flows.geojson`
        );

        if (!response.ok) {
          throw new Error(
            'Не удалось загрузить sel_flows.geojson'
          );
        }

        const geojson = await response.json();

        console.log(
          'Селевые потоки: загружено:',
          geojson.features?.length
        );

        setSelFlowsData(geojson);
      } catch (error) {
        console.error(
          'Ошибка загрузки селевых потоков:',
          error
        );
      }
    };

    loadSelFlows();
  }, []);

  useEffect(() => {
    if (!selFlowsData) return;

    try {
        const bufferedFeatures = selFlowsData.features.map((feature) => {
            if (
                !feature.geometry ||
                feature.geometry.type !== 'LineString'
            ) {
                return null;
            }

            return buffer(feature, 80, {
                units: 'meters',
            });
            })
            .filter(Boolean);

        setSelFlowsBufferData({
            type: 'FeatureCollection',
            features: bufferedFeatures,
        });

        console.log(
            'Создано буферов селевых потоков:',
            bufferedFeatures.length
        );
    } catch (error) {
        console.error(
        'Ошибка создания буферов селевых потоков:',
        error
        );
    }
    }, [selFlowsData]);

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

        console.log(
            'Селевые потоки: загружено ПППН:',
            geojson.features?.length
        );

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
    if (!map || !selFlowsData) return;

    const sourceId = 'sel-flows-source';
    const lineLayerId = 'sel-flows-line';
    const bufferSourceId = 'sel-flows-buffer-source';
    const bufferLayerId = 'sel-flows-buffer';

    const addLayers = () => {
        const source =
            map.getSource(sourceId);

        if (source) {
            source.setData(selFlowsData);
        } else {
            map.addSource(sourceId, {
            type: 'geojson',
            data: selFlowsData,
            });
        }

        if (!map.getLayer(lineLayerId)) {
            map.addLayer({
            id: lineLayerId,
            type: 'line',
            source: sourceId,

            paint: {
                'line-color': '#3b82f6',
                'line-width': 3,
                'line-opacity': 0.9,
            },
            });
        }

        if (selFlowsBufferData) {
            const bufferSource =
            map.getSource(bufferSourceId);

            if (bufferSource) {
            bufferSource.setData(
                selFlowsBufferData
            );
            } else {
            map.addSource(bufferSourceId, {
                type: 'geojson',
                data: selFlowsBufferData,
            });
            }

            if (!map.getLayer(bufferLayerId)) {
            map.addLayer(
                {
                id: bufferLayerId,
                type: 'fill',
                source: bufferSourceId,

                paint: {
                    'fill-color': '#3b82f6',
                    'fill-opacity': 0.1,
                },
                },
                lineLayerId
            );
            }
        }

        const pppnLayers = [
            'sel-flows-existing-clusters',
            'sel-flows-existing-cluster-count',
            'sel-flows-existing-points',

            'sel-flows-recommended-clusters',
            'sel-flows-recommended-cluster-count',
            'sel-flows-recommended-points',
        ];

        pppnLayers.forEach((layerId) => {
            if (map.getLayer(layerId)) {
            map.moveLayer(layerId);
            }
        });
        };

    if (
      map.getLayer(lineLayerId)
    ) {
      addLayers();
      return;
    }

    if (map.isStyleLoaded()) {
      addLayers();
    } else {
      map.once('load', addLayers);
    }
  }, [mapRef, selFlowsData, selFlowsBufferData]);

  useEffect(() => {
    const map = mapRef?.current;

    if (
        !map ||
        !pppnData ||
        !selFlowsData
    ) {
        return;
    }

    const existingSourceId =
        'sel-flows-existing-pppn-source';

    const recommendedSourceId =
        'sel-flows-recommended-pppn-source';

    const existingClusterId =
        'sel-flows-existing-clusters';

    const existingClusterCountId =
        'sel-flows-existing-cluster-count';

    const existingPointId =
        'sel-flows-existing-points';

    const recommendedClusterId =
        'sel-flows-recommended-clusters';

    const recommendedClusterCountId =
        'sel-flows-recommended-cluster-count';

    const recommendedPointId =
        'sel-flows-recommended-points';


    const addPPPNLayers = () => {
        const preparedFeatures =
        pppnData.features.map(
            (feature) => {
            const coordinates =
                feature.geometry?.coordinates;

            if (!coordinates) {
                return feature;
            }

            const [lng, lat] =
                coordinates;

            const distance =
                calculateMinDistanceToSelFlows(
                lat,
                lng,
                selFlowsData
                );

            const isUnderThreat =
                distance <= 200;

            const rawRecommended =
                feature.properties
                ?.is_recommended;

            const isRecommended =
                rawRecommended === true ||
                rawRecommended === 'true' ||
                rawRecommended === 1 ||
                rawRecommended === '1';

            return {
                ...feature,

                properties: {
                ...feature.properties,

                __isRecommended:
                    isRecommended,

                __isUnderThreat:
                    isUnderThreat,

                __selFlowDistance:
                    Math.round(distance),
                },
            };
            }
        );

        const existingGeojson = {
        type: 'FeatureCollection',

        features:
            preparedFeatures.filter(
            (feature) =>
                !feature.properties
                ?.__isRecommended
            ),
        };

        const recommendedGeojson = {
        type: 'FeatureCollection',

        features:
            preparedFeatures.filter(
            (feature) =>
                feature.properties
                ?.__isRecommended
            ),
        };

        if (
            map.getSource(existingSourceId)
        ) {
        map
            .getSource(existingSourceId)
            .setData(existingGeojson);
        } else {
            map.addSource(
                existingSourceId,
                {
                type: 'geojson',
                data: existingGeojson,

                cluster: true,
                clusterRadius: 30,
                clusterMaxZoom: 14,
                }
            );
        }

        if (
            !map.getLayer(
                existingClusterId
            )
        ) {
        map.addLayer({
            id: existingClusterId,
            type: 'circle',
            source: existingSourceId,

            filter: [
            'has',
            'point_count',
            ],

            paint: {
            'circle-color':
                '#22c55e',

            'circle-radius': 14,

            'circle-stroke-color':
                '#ffffff',

            'circle-stroke-width': 2,

            'circle-opacity': 0.95,
            },
        });
        }

        if (
        !map.getLayer(
            existingClusterCountId
        )
        ) {
        map.addLayer({
            id:
            existingClusterCountId,

            type: 'symbol',

            source: existingSourceId,

            filter: [
            'has',
            'point_count',
            ],

            layout: {
            'text-field': [
                'get',
                'point_count_abbreviated',
            ],

            'text-size': 11,
            },

            paint: {
            'text-color':
                '#ffffff',
            },
        });
        }

        if (
        !map.getLayer(existingPointId)
        ) {
        map.addLayer({
            id: existingPointId,

            type: 'circle',

            source: existingSourceId,

            filter: [
            '!',
            ['has', 'point_count'],
            ],

            paint: {
            'circle-radius': 7,

            'circle-color':
                '#22c55e',

            'circle-stroke-color': [
                'case',

                [
                '==',
                [
                    'get',
                    '__isUnderThreat',
                ],
                true,
                ],

                '#ef4444',
                '#ffffff',
            ],

            'circle-stroke-width': [
                'case',

                [
                '==',
                [
                    'get',
                    '__isUnderThreat',
                ],
                true,
                ],

                3,
                2,
            ],

            'circle-opacity': 0.95,
            },
        });
        }

        if (
        map.getSource(
            recommendedSourceId
        )
        ) {
        map
            .getSource(
            recommendedSourceId
            )
            .setData(
            recommendedGeojson
            );
        } else {
        map.addSource(
            recommendedSourceId,
            {
            type: 'geojson',

            data:
                recommendedGeojson,

            cluster: true,

            clusterRadius: 30,

            clusterMaxZoom: 14,
            }
        );
        }

        if (
        !map.getLayer(
            recommendedClusterId
        )
        ) {
        map.addLayer({
            id:
            recommendedClusterId,

            type: 'circle',

            source:
            recommendedSourceId,

            filter: [
            'has',
            'point_count',
            ],

            paint: {
            'circle-color':
                '#3b82f6',

            'circle-radius': 14,

            'circle-stroke-color':
                '#ffffff',

            'circle-stroke-width': 2,

            'circle-opacity': 0.95,
            },
        });
        }

        if (
        !map.getLayer(
            recommendedClusterCountId
        )
        ) {
        map.addLayer({
            id:
            recommendedClusterCountId,

            type: 'symbol',

            source:
            recommendedSourceId,

            filter: [
            'has',
            'point_count',
            ],

            layout: {
            'text-field': [
                'get',
                'point_count_abbreviated',
            ],

            'text-size': 11,
            },

            paint: {
            'text-color':
                '#ffffff',
            },
        });
        }

        if (
        !map.getLayer(
            recommendedPointId
        )
        ) {
        map.addLayer({
            id:
            recommendedPointId,

            type: 'circle',

            source:
            recommendedSourceId,

            filter: [
            '!',
            ['has', 'point_count'],
            ],

            paint: {
            'circle-radius': 7,

            'circle-color':
                '#3b82f6',

            'circle-stroke-color': [
                'case',

                [
                '==',
                [
                    'get',
                    '__isUnderThreat',
                ],
                true,
                ],

                '#ef4444',
                '#ffffff',
            ],

            'circle-stroke-width': [
                'case',

                [
                '==',
                [
                    'get',
                    '__isUnderThreat',
                ],
                true,
                ],

                3,
                2,
            ],

            'circle-opacity': 0.95,
            },
        });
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

    if (
        map.getLayer(existingPointId) ||
        map.getLayer(
        recommendedPointId
        )
    ) {
        addPPPNLayers();
        return;
    }

    if (map.isStyleLoaded()) {
        addPPPNLayers();
    } else {
        map.once(
            'load',
            addPPPNLayers
        );
    }
    }, [
        mapRef,
        pppnData,
        selFlowsData,
    ]);
    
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
    
        return 'N/A';
      };
    
      const buildPopupHtml = (props) => {
        const isRecommended =
          props?.__isRecommended === true ||
          props?.__isRecommended === 'true';
    
        const title = getDisplayName(props);
    
        const typeLabel = isRecommended
          ? 'Рекомендуемый ПППН'
          : 'Существующий ПППН';
    
        const typeColor = isRecommended
          ? '#2563eb'
          : '#16a34a';
    
        const floors =
          props?.floors ??
          props?.amount_of_floors ??
          1;
    
        const seats =
          props?.seats ?? 0;
    
        const beds =
          props?.beds ?? 0;
    
        const category =
          props?.category &&
          props.category !== 'Неизвестно'
            ? props.category
            : 'N/A';
    
        const address =
          props?.address ||
          props?.full_address ||
          'Адрес не указан';
    
        return `
          <div
            style="
              min-width: 250px;
              max-width: 290px;
              font-family: Inter, sans-serif;
              color: #1f2937;
            "
          >
    
            <div
              style="
                background: ${typeColor};
                color: white;
                font-weight: 600;
                font-size: 14px;
                padding: 10px 14px;
                margin: -16px -16px 14px -16px;
                border-radius: 14px 14px 0 0;
              "
            >
              ${isRecommended ? '📍' : '🏥'}
              ${typeLabel}
            </div>
    
    
            <div
              style="
                font-size: 14px;
                font-weight: 700;
                line-height: 1.35;
                margin-bottom: 8px;
              "
            >
              ${title}
            </div>
    
    
            <div
              style="
                font-size: 13px;
                color: #6b7280;
                margin-bottom: 14px;
              "
            >
              📍 ${address}
            </div>
    
    
            <div
              style="
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
                margin-bottom: 14px;
              "
            >
    
              <div
                style="
                  background: #eff6ff;
                  border: 1px solid #bfdbfe;
                  border-radius: 12px;
                  padding: 10px 8px;
                  text-align: center;
                "
              >
                <div
                  style="
                    font-size: 18px;
                    font-weight: 700;
                    color: #1d4ed8;
                  "
                >
                  ${floors}
                </div>
    
                <div
                  style="
                    font-size: 12px;
                    color: #2563eb;
                  "
                >
                  этажей
                </div>
              </div>
    
    
              <div
                style="
                  background: #f0fdf4;
                  border: 1px solid #bbf7d0;
                  border-radius: 12px;
                  padding: 10px 8px;
                  text-align: center;
                "
              >
                <div
                  style="
                    font-size: 18px;
                    font-weight: 700;
                    color: #166534;
                  "
                >
                  ${seats}
                </div>
    
                <div
                  style="
                    font-size: 12px;
                    color: #16a34a;
                  "
                >
                  мест
                </div>
              </div>
    
    
              <div
                style="
                  background: #fff7ed;
                  border: 1px solid #fed7aa;
                  border-radius: 12px;
                  padding: 10px 8px;
                  text-align: center;
                "
              >
                <div
                  style="
                    font-size: 18px;
                    font-weight: 700;
                    color: #c2410c;
                  "
                >
                  ${beds}
                </div>
    
                <div
                  style="
                    font-size: 12px;
                    color: #ea580c;
                  "
                >
                  кроватей
                </div>
              </div>
    
            </div>
    
    
            <div
              style="
                background: #faf5ff;
                border: 1px solid #e9d5ff;
                border-radius: 12px;
                padding: 12px;
                text-align: center;
                font-size: 13px;
                font-weight: 600;
                color: #7e22ce;
              "
            >
              🏷️ ${category}
            </div>
    
          </div>
        `;
      };
    
    
      const handlePointClick = (e) => {
        if (!e.features?.length) return;
    
        const feature = e.features[0];
    
        const props =
          feature.properties || {};
    
        const coordinates =
          feature.geometry.coordinates.slice();
    
        if (popup) {
          popup.remove();
        }
    
        popup = new maplibregl.Popup({
          closeButton: true,
          closeOnClick: true,
          offset: 12,
          maxWidth: '320px',
          className: 'sel-flows-popup',
        })
          .setLngLat(coordinates)
          .setHTML(buildPopupHtml(props))
          .addTo(map);
      };
    
    
      map.on(
        'click',
        'sel-flows-existing-points',
        handlePointClick
      );
    
      map.on(
        'click',
        'sel-flows-recommended-points',
        handlePointClick
      );
    
    
      return () => {
        map.off(
          'click',
          'sel-flows-existing-points',
          handlePointClick
        );
    
        map.off(
          'click',
          'sel-flows-recommended-points',
          handlePointClick
        );
    
        if (popup) {
          popup.remove();
        }
      };
    }, [mapRef]);
    
    useEffect(() => {
      const map = mapRef?.current;
    
      if (!map) return;
    
      const layers = [
        'sel-flows-existing-points',
        'sel-flows-recommended-points',
        'sel-flows-existing-clusters',
        'sel-flows-recommended-clusters',
      ];
    
      const enter = () => {
        map.getCanvas().style.cursor = 'pointer';
      };
    
      const leave = () => {
        map.getCanvas().style.cursor = '';
      };
    
      layers.forEach((layerId) => {
        map.on('mouseenter', layerId, enter);
        map.on('mouseleave', layerId, leave);
      });
    
      return () => {
        layers.forEach((layerId) => {
          map.off('mouseenter', layerId, enter);
          map.off('mouseleave', layerId, leave);
        });
      };
    }, [mapRef]);
};
