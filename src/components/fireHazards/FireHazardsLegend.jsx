const FireHazardsLegend = () => {
  return (
    <div
      className="
        absolute
        left-4
        bottom-4
        z-20
        bg-white/95
        border border-gray-200
        rounded-lg
        shadow-sm
        p-3
        min-w-[240px]
      "
    >
      <div className="text-sm font-semibold text-gray-800 mb-3">
        Легенда
      </div>

      <div className="space-y-2">
        {/* FIRE GRIDS */}

        <div className="text-xs font-medium text-gray-700">
          Пожарный риск
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-sm bg-green-500" />

          <span className="text-xs text-gray-600">
            Низкий риск
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-sm bg-orange-500" />

          <span className="text-xs text-gray-600">
            Средний риск
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-sm bg-red-500" />

          <span className="text-xs text-gray-600">
            Высокий риск
          </span>
        </div>


        <div className="border-t border-gray-100 my-2" />


        {/* PPPN */}

        <div className="text-xs font-medium text-gray-700">
          ПППН
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full bg-green-500"
            style={{
              border: '2px solid white',
              boxShadow:
                '0 0 0 1px #d1d5db',
            }}
          />

          <span className="text-xs text-gray-600">
            Существующие безопасные
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full bg-green-500"
            style={{
              border:
                '3px solid #ef4444',
            }}
          />

          <span className="text-xs text-gray-600">
            Существующие в зоне риска
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full bg-blue-500"
            style={{
              border: '2px solid white',
              boxShadow:
                '0 0 0 1px #d1d5db',
            }}
          />

          <span className="text-xs text-gray-600">
            Рекомендуемые безопасные
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full bg-blue-500"
            style={{
              border:
                '3px solid #ef4444',
            }}
          />

          <span className="text-xs text-gray-600">
            Рекомендуемые в зоне риска
          </span>
        </div>

        <div className="pt-1 text-[11px] text-gray-400 leading-snug">
        <div>
          Классификация: пожары на 1000 человек
        </div>

        <div className="mt-1">
          ПППН: категоризация по зонам пожарного риска
        </div>
      </div>
      </div>
    </div>
  );
};

export default FireHazardsLegend;