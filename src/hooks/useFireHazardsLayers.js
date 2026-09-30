import { useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';

export const useFireHazardsLayers = ({
  mapRef,
}) => {
  const [fireGridsData, setFireGridsData] =
    useState(null);

  const [pppnData, setPppnData] =
    useState(null);


  // ============================
  // ЗАГРУЗКА ПОЖАРНЫХ ГРИДОВ
  // ============================

  useEffect(() => {
    const loadFireGrids = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/fire_grids.geojson`
        );

        if (!response.ok) {
          throw new Error(
            'Не удалось загрузить fire_grids.geojson'
          );
        }

        const geojson =
          await response.json();

        console.log(
          'Пожарные гриды:',
          geojson.features?.length
        );

        setFireGridsData(geojson);
      } catch (error) {
        console.error(
          'Ошибка загрузки пожарных гридов:',
          error
        );
      }
    };

    loadFireGrids();
  }, []);


  // ============================
  // ЗАГРУЗКА ПППН
  // ============================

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

        const geojson =
          await response.json();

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


  // ============================
  // ПОЖАРНЫЕ ГРИДЫ
  // ============================

  useEffect(() => {
    const map = mapRef?.current;

    if (!map || !fireGridsData) {
      return;
    }

    const sourceId =
      'fire-hazards-grids-source';

    const fillLayerId =
      'fire-hazards-grids-fill';

    const addFireLayers = () => {
      const source =
        map.getSource(sourceId);

      if (source) {
        source.setData(
          fireGridsData
        );
      } else {
        map.addSource(sourceId, {
          type: 'geojson',
          data: fireGridsData,
        });
      }


      // Заливка
      if (!map.getLayer(fillLayerId)) {
        map.addLayer({
          id: fillLayerId,

          type: 'fill',

          source: sourceId,

          paint: {
            'fill-color': [
              'match',

              [
                'get',
                'fire_risk_color',
              ],

              'green',
              '#22c55e',

              'orange',
              '#f97316',

              'red',
              '#ef4444',

              '#94a3b8',
            ],

            'fill-opacity': [
              'match',

              [
                'get',
                'fire_risk_color',
              ],

              'green',
              0.35,

              'orange',
              0.5,

              'red',
              0.6,

              0.25,
            ],
          },
        });
      }
    };

    if (
      map.getLayer(fillLayerId)
    ) {
      addFireLayers();
      return;
    }

    if (map.isStyleLoaded()) {
      addFireLayers();
    } else {
      map.once(
        'load',
        addFireLayers
      );
    }
  }, [
    mapRef,
    fireGridsData,
  ]);

  useEffect(() => {
    const map = mapRef?.current;

    if (!map || !pppnData) {
      return;
    }


    const existingSourceId =
      'fire-existing-pppn-source';

    const recommendedSourceId =
      'fire-recommended-pppn-source';


    const existingClusterId =
      'fire-existing-clusters';

    const existingClusterCountId =
      'fire-existing-cluster-count';

    const existingPointId =
      'fire-existing-points';


    const recommendedClusterId =
      'fire-recommended-clusters';

    const recommendedClusterCountId =
      'fire-recommended-cluster-count';

    const recommendedPointId =
      'fire-recommended-points';


    const addPPPNLayers = () => {
      const preparedFeatures =
        pppnData.features.map(
          (feature) => {
            const rawRecommended =
              feature.properties
                ?.is_recommended;

            const isRecommended =
              rawRecommended === true ||
              rawRecommended === 'true' ||
              rawRecommended === 1 ||
              rawRecommended === '1';


            const fireColor =
              feature.properties
                ?.fire_grid_color;


            const isUnderThreat =
              fireColor === 'orange' ||
              fireColor === 'red';


            return {
              ...feature,

              properties: {
                ...feature.properties,

                __isRecommended:
                  isRecommended,

                __isUnderThreat:
                  isUnderThreat,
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


      // =========================
      // EXISTING SOURCE
      // =========================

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

            data:
              existingGeojson,

            cluster: true,

            clusterRadius: 30,

            clusterMaxZoom: 14,
          }
        );
      }


      if (
        !map.getLayer(existingClusterId)
      ) {
        map.addLayer({
          id:
            existingClusterId,

          type: 'circle',

          source:
            existingSourceId,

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

          source:
            existingSourceId,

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
          existingPointId
        )
      ) {
        map.addLayer({
          id:
            existingPointId,

          type: 'circle',

          source:
            existingSourceId,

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
          },
        });
      }


      // =========================
      // RECOMMENDED SOURCE
      // =========================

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
    fireGridsData,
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

    const address =
      props?.address ||
      props?.full_address ||
      'Адрес не указан';

    const category =
      props?.category &&
      props.category !== 'Неизвестно'
        ? props.category
        : 'N/A';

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
    const props = feature.properties || {};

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
      className: 'fire-hazards-popup',
    })
      .setLngLat(coordinates)
      .setHTML(buildPopupHtml(props))
      .addTo(map);
  };

  map.on(
    'click',
    'fire-existing-points',
    handlePointClick
  );

  map.on(
    'click',
    'fire-recommended-points',
    handlePointClick
  );

  return () => {
    map.off(
      'click',
      'fire-existing-points',
      handlePointClick
    );

    map.off(
      'click',
      'fire-recommended-points',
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

  const interactiveLayers = [
    'fire-existing-points',
    'fire-recommended-points',
    'fire-existing-clusters',
    'fire-recommended-clusters',
  ];

  const handleMouseEnter = () => {
    map.getCanvas().style.cursor = 'pointer';
  };

  const handleMouseLeave = () => {
    map.getCanvas().style.cursor = '';
  };

  interactiveLayers.forEach((layerId) => {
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
    interactiveLayers.forEach((layerId) => {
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