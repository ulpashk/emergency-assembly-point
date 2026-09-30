import React from 'react';

const MeetingPlacesRiskSwitcher = ({
  riskLevel,
  onChange,
}) => {
  return (
    <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20">
      <div className="bg-white/95 backdrop-blur-md shadow-lg border border-gray-200 rounded-xl p-1 flex gap-1">
        <button
            onClick={() => {
                onChange('partial');
            }}
          className={`
            px-4 py-2 rounded-lg text-sm font-medium transition
            ${
              riskLevel === 'partial'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }
          `}
        >
          Частичное обрушение
        </button>

        <button
            onClick={() => {
                onChange('strong');
            }}
          className={`
            px-4 py-2 rounded-lg text-sm font-medium transition
            ${
              riskLevel === 'strong'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }
          `}
        >
          Сильное обрушение
        </button>
      </div>
    </div>
  );
};

export default MeetingPlacesRiskSwitcher;