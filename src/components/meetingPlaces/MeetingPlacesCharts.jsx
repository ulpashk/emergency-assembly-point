import { useEffect, useState } from 'react';

const COLORS = {
  green: '#22c55e',
  orange: '#f97316',
  red: '#ef4444',
};

const BarChart = ({ title, data }) => {
  const maxValue = Math.max(
    ...data.map((item) => item.value),
    1
  );

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">
        {title}
      </h3>

      <div className="h-[180px] flex items-end gap-3">
        {data.map((item) => {
          const height =
            (item.value / maxValue) * 115;

          return (
            <div
              key={item.name}
              className="flex-1 h-full flex flex-col justify-end items-center min-w-0"
            >
              <div className="w-full h-[115px] flex items-end">
                <div
                  className="w-full rounded-t transition-all duration-300"
                  style={{
                    height: `${height}px`,
                    backgroundColor: item.color,
                    minHeight:
                      item.value > 0 ? '3px' : '0',
                  }}
                  title={`${item.name}: ${item.value.toLocaleString('ru-RU')}`}
                />
              </div>

              <div className="mt-2 text-[11px] text-gray-500 text-center leading-tight">
                {item.name}
              </div>

              <div className="mt-1 text-xs font-semibold text-gray-700">
                {item.value.toLocaleString('ru-RU')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


const MeetingPlacesCharts = ({ riskLevel }) => {
  const [capacityData, setCapacityData] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${import.meta.env.BASE_URL}data/pppn_capacity_by_risk_zones.json`
        );

        if (!response.ok) {
          throw new Error(
            'Не удалось загрузить pppn_capacity_by_risk_zones.json'
          );
        }

        const data = await response.json();

        setCapacityData(data);
      } catch (error) {
        console.error(
          'Ошибка загрузки данных графиков:',
          error
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-gray-500">
        Загрузка графиков...
      </div>
    );
  }

  if (!capacityData) {
    return (
      <div className="p-4 text-sm text-red-500">
        Не удалось загрузить данные графиков
      </div>
    );
  }

  const currentData =
    capacityData[
      riskLevel === 'partial'
        ? 'partial_collapse'
        : 'strong_collapse'
    ];

  if (!currentData) {
    return (
      <div className="p-4 text-sm text-gray-500">
        Нет данных для выбранного режима
      </div>
    );
  }

  const modeTitle =
    riskLevel === 'partial'
      ? 'Частичное обрушение'
      : 'Сильное обрушение';


  const seatsData = [
    {
      name: 'Зеленые зоны',
      value:
        currentData?.all_pppn?.green_zones
          ?.seats || 0,
      color: COLORS.green,
    },
    {
      name: 'Оранжевые зоны',
      value:
        currentData?.all_pppn?.orange_zones
          ?.seats || 0,
      color: COLORS.orange,
    },
    {
      name: 'Красные зоны',
      value:
        currentData?.all_pppn?.red_zones
          ?.seats || 0,
      color: COLORS.red,
    },
  ];

  const bedsData = [
    {
      name: 'Зеленые зоны',
      value:
        currentData?.all_pppn?.green_zones
          ?.beds || 0,
      color: COLORS.green,
    },
    {
      name: 'Оранжевые зоны',
      value:
        currentData?.all_pppn?.orange_zones
          ?.beds || 0,
      color: COLORS.orange,
    },
    {
      name: 'Красные зоны',
      value:
        currentData?.all_pppn?.red_zones
          ?.beds || 0,
      color: COLORS.red,
    },
  ];

  const existingData = [
    {
      name: 'Зеленые сид.',
      value:
        currentData?.existing_pppn
          ?.green_zones?.seats || 0,
      color: '#22c55e',
    },
    {
      name: 'Зеленые леж.',
      value:
        currentData?.existing_pppn
          ?.green_zones?.beds || 0,
      color: '#16a34a',
    },

    {
      name: 'Оранж. сид.',
      value:
        currentData?.existing_pppn
          ?.orange_zones?.seats || 0,
      color: '#f97316',
    },
    {
      name: 'Оранж. леж.',
      value:
        currentData?.existing_pppn
          ?.orange_zones?.beds || 0,
      color: '#ea580c',
    },

    {
      name: 'Красные сид.',
      value:
        currentData?.existing_pppn
          ?.red_zones?.seats || 0,
      color: '#ef4444',
    },
    {
      name: 'Красные леж.',
      value:
        currentData?.existing_pppn
          ?.red_zones?.beds || 0,
      color: '#dc2626',
    },
  ];


  return (
    <div className="h-full overflow-y-auto pr-1">
      <div className="flex flex-col gap-3">

        <BarChart
          title={`Сидячие места в ПППН по зонам риска (${modeTitle})`}
          data={seatsData}
        />

        <BarChart
          title={`Лежачие места в ПППН по зонам риска (${modeTitle})`}
          data={bedsData}
        />

        <BarChart
          title="Сидячие и лежачие места в существующих ПППН"
          data={existingData}
        />

      </div>
    </div>
  );
};

export default MeetingPlacesCharts;