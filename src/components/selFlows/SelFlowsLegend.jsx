const SelFlowsLegend = () => {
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
      <div className="text-sm font-semibold text-gray-800 mb-3">
        Легенда
      </div>

      <div className="space-y-2">

        {/* Селевой поток */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-[3px] rounded-full bg-blue-500" />

          <span className="text-xs text-gray-600">
            Селевой поток
          </span>
        </div>

        {/* Буфер селевого потока */}
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-3 rounded-sm border border-blue-300"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
            }}
          />

          <span className="text-xs text-gray-600">
            Буфер селевого потока — 80 м
          </span>
        </div>

        <div className="border-t border-gray-100 my-2" />

        {/* Существующий безопасный */}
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

        {/* Существующий под угрозой */}
        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full bg-green-500"
            style={{
              border:
                '3px solid #ef4444',
            }}
          />

          <span className="text-xs text-gray-600">
            Существующие под угрозой
          </span>
        </div>

        {/* Рекомендуемый безопасный */}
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

        {/* Рекомендуемый под угрозой */}
        <div className="flex items-center gap-2">
          <div
            className="w-3.5 h-3.5 rounded-full bg-blue-500"
            style={{
              border:
                '3px solid #ef4444',
            }}
          />

          <span className="text-xs text-gray-600">
            Рекомендуемые под угрозой
          </span>
        </div>

        <div className="pt-1 text-[11px] text-gray-400 leading-snug">
          ПППН считается под угрозой, если находится <br/>
          на расстоянии до 200 м от селевого потока
        </div>

      </div>
    </div>
  );
};

export default SelFlowsLegend;