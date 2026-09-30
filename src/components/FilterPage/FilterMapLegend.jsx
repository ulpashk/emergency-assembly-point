const FilterMapLegend = () => {
  return (
    <div
      className="
        absolute
        left-6
        bottom-6
        z-20
        bg-white/95
        backdrop-blur-md
        border border-gray-200
        rounded-xl
        shadow-lg
        p-3
        min-w-[230px]
      "
    >
      <div className="space-y-2">

        <div className="text-xs font-medium text-gray-700">
          Пешая доступность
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
            Доступно пешком (≤1200 м)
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
            Недоступно пешком (&gt;1200 м)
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
              backgroundColor: '#22c55e',
              border: '2px solid white',
              boxShadow: '0 0 0 1px #d1d5db',
            }}
          />

          <span className="text-xs text-gray-600">
            Существующие
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full"
            style={{
              backgroundColor: '#3b82f6',
              border: '2px solid white',
              boxShadow: '0 0 0 1px #d1d5db',
            }}
          />

          <span className="text-xs text-gray-600">
            Рекомендуемые
          </span>
        </div>

      </div>
    </div>
  );
};

export default FilterMapLegend;