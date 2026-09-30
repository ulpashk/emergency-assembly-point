const COLORS = {
  existingSafe: '#22c55e',
  existingThreat: '#ef4444',
  recommendedSafe: '#3b82f6',
  recommendedThreat: '#f97316',
};

const HorizontalBarChart = ({
  title,
  data,
  valueSuffix = '',
}) => {
  const maxValue = Math.max(
    ...data.map((item) => item.value),
    1
  );

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 min-h-[210px]">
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
                <span className="text-xs text-gray-600 truncate">
                  {item.name}
                </span>

                <span className="text-xs font-semibold text-gray-700 shrink-0">
                  {item.value.toLocaleString('ru-RU')}
                  {valueSuffix}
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


const SelFlowsCharts = () => {
  const stats = {
    existingSafe: {
      count: 291,
      seats: 955000,
      beds: 241000,
    },

    existingThreat: {
      count: 63,
      seats: 240000,
      beds: 64000,
    },

    recommendedSafe: {
      count: 299,
      seats: 755000,
      beds: 189000,
    },

    recommendedThreat: {
      count: 60,
      seats: 164000,
      beds: 41000,
    },
  };

  const countData = [
    {
      name: 'Сущ. безопасные',
      value: stats.existingSafe.count,
      color: COLORS.existingSafe,
    },
    {
      name: 'Сущ. под угрозой',
      value: stats.existingThreat.count,
      color: COLORS.existingThreat,
    },
    {
      name: 'Рек. безопасные',
      value: stats.recommendedSafe.count,
      color: COLORS.recommendedSafe,
    },
    {
      name: 'Рек. под угрозой',
      value: stats.recommendedThreat.count,
      color: COLORS.recommendedThreat,
    },
  ];

  const seatsData = [
    {
      name: 'Сущ. безопасные',
      value: Math.round(
        stats.existingSafe.seats / 1000
      ),
      color: COLORS.existingSafe,
    },
    {
      name: 'Сущ. под угрозой',
      value: Math.round(
        stats.existingThreat.seats / 1000
      ),
      color: COLORS.existingThreat,
    },
    {
      name: 'Рек. безопасные',
      value: Math.round(
        stats.recommendedSafe.seats / 1000
      ),
      color: COLORS.recommendedSafe,
    },
    {
      name: 'Рек. под угрозой',
      value: Math.round(
        stats.recommendedThreat.seats / 1000
      ),
      color: COLORS.recommendedThreat,
    },
  ];

  const bedsData = [
    {
      name: 'Сущ. безопасные',
      value: Math.round(
        stats.existingSafe.beds / 1000
      ),
      color: COLORS.existingSafe,
    },
    {
      name: 'Сущ. под угрозой',
      value: Math.round(
        stats.existingThreat.beds / 1000
      ),
      color: COLORS.existingThreat,
    },
    {
      name: 'Рек. безопасные',
      value: Math.round(
        stats.recommendedSafe.beds / 1000
      ),
      color: COLORS.recommendedSafe,
    },
    {
      name: 'Рек. под угрозой',
      value: Math.round(
        stats.recommendedThreat.beds / 1000
      ),
      color: COLORS.recommendedThreat,
    },
  ];

  const safeTotal =
    stats.existingSafe.count +
    stats.recommendedSafe.count;

  const threatTotal =
    stats.existingThreat.count +
    stats.recommendedThreat.count;

  const comparisonData = [
    {
      name: 'Всего безопасных',
      value: safeTotal,
      color: '#22c55e',
    },
    {
      name: 'Всего под угрозой',
      value: threatTotal,
      color: '#ef4444',
    },
  ];


  return (
    <div className="grid grid-cols-1 gap-3">

      <HorizontalBarChart
        title="Количество ПППН"
        data={countData}
      />

      <HorizontalBarChart
        title="Сидячие места"
        data={seatsData}
        valueSuffix=" тыс."
      />

      <HorizontalBarChart
        title="Лежачие места"
        data={bedsData}
        valueSuffix=" тыс."
      />

      <HorizontalBarChart
        title="Общее сравнение"
        data={comparisonData}
      />

    </div>
  );
};

export default SelFlowsCharts;