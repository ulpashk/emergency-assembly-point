import {
  Building2,
  ShieldCheck,
  TriangleAlert,
  Armchair,
} from 'lucide-react';

const SelFlowsInfoCards = () => {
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

  const existingTotal =
    stats.existingSafe.count +
    stats.existingThreat.count;

  const recommendedTotal =
    stats.recommendedSafe.count +
    stats.recommendedThreat.count;

  const safeSeats =
    stats.existingSafe.seats +
    stats.recommendedSafe.seats;

  const safeBeds =
    stats.existingSafe.beds +
    stats.recommendedSafe.beds;

  const cards = [
    {
      value: `${existingTotal}/${recommendedTotal}`,
      title: 'Всего ПППН',
      subtitle: 'Сущ / рек',
      color: '#3b82f6',
      bgColor: '#eff6ff',
      icon: Building2,
    },
    {
      value: `${stats.existingSafe.count}/${stats.recommendedSafe.count}`,
      title: 'Безопасные ПППН',
      subtitle: 'Сущ / рек безопасные',
      color: '#22c55e',
      bgColor: '#f0fdf4',
      icon: ShieldCheck,
    },
    {
      value: `${stats.existingThreat.count}/${stats.recommendedThreat.count}`,
      title: 'ПППН под угрозой',
      subtitle: 'Сущ / рек под угрозой',
      color: '#ef4444',
      bgColor: '#fef2f2',
      icon: TriangleAlert,
    },
    {
      value: `${safeSeats.toLocaleString('ru-RU')} / ${safeBeds.toLocaleString('ru-RU')}`,
      title: 'Вместимость безопасных ПППН',
      subtitle: 'Сидячие / лежачие',
      color: '#8b5cf6',
      bgColor: '#f5f3ff',
      icon: Armchair,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="
              bg-white
              border border-gray-200
              rounded-lg
              px-4 py-3
              min-h-[92px]
              flex flex-col justify-between
            "
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div
                  className="text-xl font-semibold leading-none"
                  style={{ color: card.color }}
                >
                  {card.value}
                </div>

                <div className="mt-2 text-sm font-medium text-gray-800 leading-snug">
                  {card.title}
                </div>
              </div>

              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: card.bgColor,
                  color: card.color,
                }}
              >
                <Icon size={17} strokeWidth={2} />
              </div>
            </div>

            <div className="mt-1 text-xs text-gray-500">
              {card.subtitle}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SelFlowsInfoCards;