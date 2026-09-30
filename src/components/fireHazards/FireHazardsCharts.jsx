const COLORS = {
  green: '#22c55e',
  orange: '#f97316',
  red: '#ef4444',

  greenDark: '#16a34a',
  orangeDark: '#ea580c',
  redDark: '#dc2626',
};


const HorizontalBarChart = ({
  title,
  data,
}) => {
  const maxValue = Math.max(
    ...data.map((item) => item.value),
    1
  );

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">
        {title}
      </h3>

      <div className="space-y-3">
        {data.map((item) => {
          const width =
            (item.value / maxValue) * 100;

          return (
            <div key={item.name}>
              <div className="flex items-center justify-between gap-3 mb-1">
                <span className="text-xs text-gray-600">
                  {item.name}
                </span>

                <span className="text-xs font-semibold text-gray-700 shrink-0">
                  {item.value.toLocaleString('ru-RU')}
                </span>
              </div>

              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${width}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


const FireHazardsCharts = () => {

  // ============================
  // 1. СИДЯЧИЕ МЕСТА
  // ============================

  const seatsData = [
    {
      name: 'Зелёные зоны',
      value: 690901,
      color: COLORS.green,
    },
    {
      name: 'Оранжевые зоны',
      value: 641111,
      color: COLORS.orange,
    },
    {
      name: 'Красные зоны',
      value: 748462,
      color: COLORS.red,
    },
  ];


  // ============================
  // 2. ЛЕЖАЧИЕ МЕСТА
  // ============================

  const bedsData = [
    {
      name: 'Зелёные зоны',
      value: 174572,
      color: COLORS.green,
    },
    {
      name: 'Оранжевые зоны',
      value: 164593,
      color: COLORS.orange,
    },
    {
      name: 'Красные зоны',
      value: 187035,
      color: COLORS.red,
    },
  ];


  // ============================
  // 3. СУЩЕСТВУЮЩИЕ ПППН
  // ============================

  const existingData = [
    {
      name: 'Зелёные — сидячие',
      value: 381035,
      color: COLORS.greenDark,
    },
    {
      name: 'Зелёные — лежачие',
      value: 97145,
      color: COLORS.green,
    },

    {
      name: 'Оранжевые — сидячие',
      value: 326784,
      color: COLORS.orangeDark,
    },
    {
      name: 'Оранжевые — лежачие',
      value: 86055,
      color: COLORS.orange,
    },

    {
      name: 'Красные — сидячие',
      value: 478843,
      color: COLORS.redDark,
    },
    {
      name: 'Красные — лежачие',
      value: 119673,
      color: COLORS.red,
    },
  ];


  return (
    <div className="flex flex-col gap-3">

      <HorizontalBarChart
        title="Сидячие места в ПППН по зонам риска"
        data={seatsData}
      />

      <HorizontalBarChart
        title="Лежачие места в ПППН по зонам риска"
        data={bedsData}
      />

      <HorizontalBarChart
        title="Сидячие и лежачие места в существующих ПППН"
        data={existingData}
      />

    </div>
  );
};

export default FireHazardsCharts;