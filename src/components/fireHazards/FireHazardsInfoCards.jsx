import {
  Users,
  Flame,
  ChartNoAxesColumnIncreasing,
  Hospital,
} from 'lucide-react';

const FireHazardsInfoCards = () => {
  const cards = [
    {
      value: 615042,
      title: 'Население в оранжевой зоне',
      subtitle: 'Средний пожарный риск',
      color: '#f97316',
      bgColor: '#fff7ed',
      icon: Users,
    },
    {
      value: 415962,
      title: 'Население в красной зоне',
      subtitle: 'Высокий пожарный риск',
      color: '#ef4444',
      bgColor: '#fef2f2',
      icon: Flame,
    },
    {
      value: '65.4%',
      title: 'Средний % проживания',
      subtitle: 'В зонах пожарного риска',
      color: '#eab308',
      bgColor: '#fefce8',
      icon: ChartNoAxesColumnIncreasing,
    },
    {
      value: 502,
      title: 'ПППН в зонах риска',
      subtitle: '260 сущ + 242 рек',
      color: '#3b82f6',
      bgColor: '#eff6ff',
      icon: Hospital,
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
                  style={{
                    color: card.color,
                  }}
                >
                  {typeof card.value === 'number'
                    ? card.value.toLocaleString('ru-RU')
                    : card.value}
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
                <Icon
                  size={17}
                  strokeWidth={2}
                />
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

export default FireHazardsInfoCards;