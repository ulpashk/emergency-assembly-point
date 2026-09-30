const HomeMapLegend = () => {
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
        min-w-[230px]
      "
    >
      {/* <div className="text-sm font-semibold text-gray-800 mb-3">
        Легенда
      </div> */}

      <div className="space-y-2">
        {/* Гриды */}
        <div className="text-xs font-medium text-gray-700">
          Доступность ПППН
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-sm"
            style={{
              backgroundColor: '#1bae51',
              opacity: 0.4,
            }}
          />

          <span className="text-xs text-gray-600">
            Доступно пешком (≤1200м)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-sm"
            style={{
              backgroundColor: '#c13636',
              opacity: 0.4,
            }}
          />

          <span className="text-xs text-gray-600">
            {`Недоступно пешком (>1200м)`}
          </span>
        </div>

        <div className="border-t border-gray-100 my-2" />

        {/* ПППН */}
        <div className="text-xs font-medium text-gray-700">
          ПППН
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full"
            style={{
              backgroundColor: '#f97316',
              border: '2px solid white',
              boxShadow: '0 0 0 1px #d1d5db',
            }}
          />

          <span className="text-xs text-gray-600">
            ПППН выбранной категории
          </span>
        </div>

        <div className="pt-1 text-[11px] text-gray-400 leading-snug">
          Доступность рассчитывается для выбранной категории ПППН
        </div>
      </div>
    </div>
  );
};

export default HomeMapLegend;