import {
  Users,
  TriangleAlert,
  ChartNoAxesColumnIncreasing,
  Hospital,
} from 'lucide-react';

const MeetingPlacesInfoCards = ({ riskLevel }) => {
  const stats =
    riskLevel === 'partial'
      ? {
          orangePopulation: 296515,
          redPopulation: 3097,
          avgLivingPercent: 19,
          pppnInRisk: 67,
          pppnSubtitle: '39 сущ + 28 рек',
        }
      : {
          orangePopulation: 860896,
          redPopulation: 353097,
          avgLivingPercent: 77,
          pppnInRisk: 487,
          pppnSubtitle: '247 сущ + 240 рек',
        };

  const cards = [
    {
      value: stats.orangePopulation,
      title: 'Население в оранжевой зоне',
      subtitle:
        riskLevel === 'partial'
          ? 'Частичное обрушение'
          : 'Сильное обрушение',
      color: '#f97316',
      bgColor: '#fff7ed',
      icon: Users,
    },
    {
      value: stats.redPopulation,
      title: 'Население в красной зоне',
      subtitle:
        riskLevel === 'partial'
          ? 'Частичное обрушение'
          : 'Сильное обрушение',
      color: '#ef4444',
      bgColor: '#fef2f2',
      icon: TriangleAlert,
    },
    {
      value: `${stats.avgLivingPercent}%`,
      title: 'Средний % проживания',
      subtitle: 'В зонах риска',
      color: '#eab308',
      bgColor: '#fefce8',
      icon: ChartNoAxesColumnIncreasing,
    },
    {
      value: stats.pppnInRisk,
      title: 'ПППН в зонах риска',
      subtitle: stats.pppnSubtitle,
      color: '#22c55e',
      bgColor: '#f0fdf4',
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
                  style={{ color: card.color }}
                >
                  {Number.isFinite(card.value)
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

export default MeetingPlacesInfoCards;