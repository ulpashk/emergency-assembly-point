const MeetingPlacesLegend = ({ riskLevel }) => {
  const items =
    riskLevel === 'partial'
      ? [
          {
            color: '#22c55e',
            label: 'Низкий риск (<68%)',
          },
          {
            color: '#f97316',
            label: 'Средний риск (68–87%)',
          },
          {
            color: '#ef4444',
            label: 'Высокий риск (≥88%)',
          },
        ]
      : [
          {
            color: '#22c55e',
            label: 'Низкий риск (<52%)',
          },
          {
            color: '#f97316',
            label: 'Средний риск (52–71%)',
          },
          {
            color: '#ef4444',
            label: 'Высокий риск (≥72%)',
          },
        ];

  return (
    <div className="absolute bottom-5 right-5 z-20 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-gray-200 p-4">
      <div className="font-semibold text-sm text-gray-800 mb-3">
        Зоны риска
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2"
          >
            <div
              className="w-3 h-3 rounded-sm"
              style={{
                backgroundColor: item.color,
              }}
            />

            <span className="text-xs text-gray-600">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="font-semibold text-sm text-gray-800 mb-3">
            ПППН
        </div>

        <div className="space-y-2">

            <div className="flex items-center gap-2">
            <div
                className="w-4 h-4 rounded-full"
                style={{
                backgroundColor: '#22c55e',
                border: '2px solid white',
                boxShadow: '0 0 0 1px #d1d5db',
                }}
            />

            <span className="text-xs text-gray-600">
                Существующие безопасные
            </span>
            </div>

            <div className="flex items-center gap-2">
            <div
                className="w-4 h-4 rounded-full"
                style={{
                backgroundColor: '#22c55e',
                border: '3px solid #ef4444',
                }}
            />

            <span className="text-xs text-gray-600">
                Существующие в зонах риска
            </span>
            </div>

            {/* Рекомендуемый безопасный */}
            <div className="flex items-center gap-2">
            <div
                className="w-4 h-4 rounded-full"
                style={{
                backgroundColor: '#3b82f6',
                border: '2px solid white',
                boxShadow: '0 0 0 1px #d1d5db',
                }}
            />

            <span className="text-xs text-gray-600">
                Рекомендуемые безопасные
            </span>
            </div>

            {/* Рекомендуемый риск */}
            <div className="flex items-center gap-2">
            <div
                className="w-4 h-4 rounded-full"
                style={{
                backgroundColor: '#3b82f6',
                border: '3px solid #ef4444',
                }}
            />

            <span className="text-xs text-gray-600">
                Рекомендуемые в зонах риска
            </span>
            </div>

        </div>
        </div>
        <div className="mt-4 pt-3 border-t border-gray-200 text-[11px] text-gray-400 leading-snug">
          <div className="font-medium text-gray-500 mb-1">
            Пороги покрытия (сильное обрушение):
          </div>

          <div>Красные: ≥72%</div>
          <div>Оранжевые: 52-71%</div>
          <div>Зеленые: &lt;52%</div>
          <div className="mt-1">
            ПППН: категоризируются по текущему режиму
          </div>
        </div>
    </div>
  );
};

export default MeetingPlacesLegend;