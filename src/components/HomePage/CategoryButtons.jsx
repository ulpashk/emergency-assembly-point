import React from 'react';

const CategoryButtons = ({ selectedCategory, setSelectedCategory }) => {
  const categories = [
    { id: 1, label: 'Категория 1', years: '(2026-2028)' },
    { id: 2, label: 'Категория 2', years: '(2029-2030)' },
    { id: 3, label: 'Категория 3', years: '(2026-2030)' },
  ];

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
      {categories.map((cat) => {
        const isSelected = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg font-bold text-center transition-all duration-200 shadow-lg cursor-pointer flex flex-col items-center justify-center min-w-[100px] ${
              isSelected
                ? 'bg-green-500 text-white shadow-green-500/30'
                : 'bg-white text-gray-800 hover:bg-gray-50'
            }`}
          >
            <span className="text-sm">{cat.label}</span>
            <span className={`text-[10px] ${isSelected ? 'text-white/90' : 'text-gray-500'}`}>
              {cat.years}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryButtons;