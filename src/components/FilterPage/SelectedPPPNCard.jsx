import React from 'react';

const getPPPNDisplayName = (pppn) => {
  const name = pppn?.name?.trim();

  if (
    name &&
    name !== 'N/A' &&
    name !== 'NA' &&
    name !== 'Неизвестно'
  ) {
    return name;
  }

  const category = pppn?.category?.trim();

  if (
    category &&
    category !== 'N/A' &&
    category !== 'Неизвестно'
  ) {
    return category;
  }

  return 'Учебные учреждения';
};

const SelectedPPPNCard = ({ selectedPPPN, nearbyRoutes, onClose }) => {
  if (!selectedPPPN) return null;

  return (
    <div className="absolute bottom-6 left-6 z-20 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 p-5 w-96 max-h-[400px] flex flex-col animate-fadeIn">
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-bold text-gray-900 text-base leading-tight">
          {getPPPNDisplayName(selectedPPPN)}
        </h4>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 font-bold text-sm px-2 py-0.5 rounded-lg bg-gray-100 transition-colors"
        >
          ✕
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-3">📍 {selectedPPPN.address}</p>

      <div className="grid grid-cols-2 gap-2 mb-4 shrink-0">
        <div className="bg-green-50 border border-green-100 rounded-xl p-2 text-center">
          <div className="text-xs text-green-600 font-medium">Сидячие места</div>
          <div className="font-bold text-green-800 text-sm">{selectedPPPN.seats}</div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-2 text-center">
          <div className="text-xs text-blue-600 font-medium">Кровати</div>
          <div className="font-bold text-blue-800 text-sm">{selectedPPPN.beds}</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
        <h5 className="font-medium text-gray-800 text-sm mb-3 flex items-center gap-2">
          🚌 Маршруты в радиусе 300м ({nearbyRoutes.length}):
        </h5>
        
        {nearbyRoutes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {nearbyRoutes.map((group, index) => (
              <span
                key={index}
                title={`Расстояние: ${group.minDistance}м`}
                className="bg-[#f0f9ff] text-[#0369a1] border border-[#bae6fd] text-[13px] font-semibold px-3 py-1.5 rounded-lg shadow-sm"
              >
                №{group.number}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">Маршруты поблизости не найдены</p>
        )}
      </div>
    </div>
  );
};

export default SelectedPPPNCard;