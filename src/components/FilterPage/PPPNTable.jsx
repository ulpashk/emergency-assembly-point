import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as XLSX from 'xlsx';

const PPPNTable = ({ onPPPNSelect, onFilteredPPPNChange, selectedPPPN }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const selectedRowRef = useRef(null);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: [],
    seismic_eval: [],
    public_object: [],
    type: [],
    partial_collapse_zone: [],
    strong_collapse_zone: [],
    mudflow_risk: [],
    fire_grid_color: [],
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/reception_points_from_csv.geojson`);
        if (!response.ok) throw new Error('Ошибка загрузки данных');
        const geoJson = await response.json();

        // const formatted = geoJson.features.map((feature, index) => {
        //   const props = feature.properties;
        //   const coords = feature.geometry.coordinates;
          
        //   return {
        //     id: index + 1,
        //     name: props.name || `ПППН-${index + 1}`,
        //     address: props.address || 'Адрес не указан',
        //     category: props.category || 'Неизвестно',
        //     seats: props.seats || 0,
        //     beds: props.beds || 0,
        //     floors: props.floors || 1,
        //     is_recommended: props.is_recommended || false,
        //     type: props.is_recommended ? 'Рекомендуемый' : 'Существующий',
        //     longitude: coords[0], 
        //     latitude: coords[1],
        //     coordinates: [coords[1], coords[0]]
        //   };
        // });
        const formatted = geoJson.features.map((feature, index) => {
          const props = feature.properties;
          const coords = feature.geometry.coordinates;

          const isRecommended = Boolean(props.is_recommended);

          return {
            id: index + 1,

            name:
              props.name ||
              props.building_name ||
              props.category ||
              `ПППН-${index + 1}`,

            address:
              props.address ||
              props.full_address ||
              'Адрес не указан',

            building_name: props.building_name || props.name || '',
            full_address: props.full_address || props.address || 'Адрес не указан',

            category: props.category || 'Неизвестно',
            categoryNew: props.category_new || 'Неизвестно',

            seismic_eval: props.seismic_eval || 'Неизвестно',
            public_object: props.public_object || 'Неизвестно',

            seats: Number(props.seats) || 0,
            beds: Number(props.beds) || 0,

            floors:
              Number(props.floors ?? props.amount_of_floors) || 1,

            amount_of_floors:
              Number(props.amount_of_floors ?? props.floors) || 1,

            is_recommended: isRecommended,

            is_PPN:
              props.is_PPN ??
              (isRecommended ? 'Нет' : 'Да'),

            type: isRecommended
              ? 'Рекомендуемый'
              : 'Существующий',

            partial_collapse_zone:
              props.partial_collapse_zone || 'unknown',

            strong_collapse_zone:
              props.strong_collapse_zone || 'unknown',

            mudflow_risk:
              props.mudflow_risk || 'unknown',

            fire_grid_color:
              props.fire_grid_color || 'unknown',

            description: props.description || '',

            longitude: coords[0],
            latitude: coords[1],

            // Оставляю именно твой текущий формат,
            // потому что FilterPage сейчас рассчитывает на [lat, lng].
            coordinates: [coords[1], coords[0]],
          };
        });

        setData(formatted);
        setLoading(false);
      } catch (err) {
        console.error('Ошибка загрузки таблицы ПППН:', err);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // const currentFilteredData = useMemo(() => {
  //   if (!searchTerm) return data;
    
  //   return data.filter(item => 
  //     item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     item.address.toLowerCase().includes(searchTerm.toLowerCase())
  //   );
  // }, [data, searchTerm]); 

  const currentFilteredData = useMemo(() => {
    return data.filter((item) => {
      const search = searchTerm.trim().toLowerCase();

      if (
        search &&
        !item.name.toLowerCase().includes(search) &&
        !item.address.toLowerCase().includes(search)
      ) {
        return false;
      }

      if (
        filters.category.length > 0 &&
        !filters.category.includes(item.category)
      ) {
        return false;
      }

      if (
        filters.seismic_eval.length > 0 &&
        !filters.seismic_eval.includes(item.seismic_eval)
      ) {
        return false;
      }

      if (
        filters.public_object.length > 0 &&
        !filters.public_object.includes(item.public_object)
      ) {
        return false;
      }

      if (
        filters.type.length > 0 &&
        !filters.type.includes(item.type)
      ) {
        return false;
      }

      if (
        filters.partial_collapse_zone.length > 0 &&
        !filters.partial_collapse_zone.includes(
          item.partial_collapse_zone
        )
      ) {
        return false;
      }

      if (
        filters.strong_collapse_zone.length > 0 &&
        !filters.strong_collapse_zone.includes(
          item.strong_collapse_zone
        )
      ) {
        return false;
      }

      if (
        filters.mudflow_risk.length > 0 &&
        !filters.mudflow_risk.includes(item.mudflow_risk)
      ) {
        return false;
      }

      if (
        filters.fire_grid_color.length > 0 &&
        !filters.fire_grid_color.includes(
          item.fire_grid_color
        )
      ) {
        return false;
      }

      return true;
    });
  }, [data, searchTerm, filters]);

  const filterOptions = useMemo(() => {
    const unique = (field) =>
      [...new Set(data.map((item) => item[field]))]
        .filter(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== ''
        )
        .sort();

    return {
      categories: unique('category'),
      seismic: unique('seismic_eval'),
      publicObjects: unique('public_object'),
      types: unique('type'),
      partialCollapse: unique('partial_collapse_zone'),
      strongCollapse: unique('strong_collapse_zone'),
      mudflow: unique('mudflow_risk'),
      fireGrid: unique('fire_grid_color'),
    };
  }, [data]);

  useEffect(() => {
    if (onFilteredPPPNChange) {
      onFilteredPPPNChange(currentFilteredData);
    }
  }, [currentFilteredData, onFilteredPPPNChange]);

  useEffect(() => {
    if (
      selectedPPPN &&
      selectedRowRef.current
    ) {
      selectedRowRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [selectedPPPN]);

  const translateZone = (value) => {
    const values = {
      green: 'Зеленая',
      orange: 'Оранжевая',
      red: 'Красная',
      unknown: 'Неизвестно',
    };

    return values[value] || value;
  };

  const translateMudflow = (value) => {
    const values = {
      safe: 'Безопасно',
      dangerous: 'Опасно',
      unknown: 'Неизвестно',
    };

    return values[value] || value;
  };

  const translateSeismic = (value) => {
    const values = {
      'Да': 'Пройдено',
      'Нет': 'Не пройдено',
      'Неизвестно': 'Неизвестно',
    };

    return values[value] || value;
  };

  const exportToExcel = () => {
    if (currentFilteredData.length === 0) return;

    const exportData = currentFilteredData.map((item) => ({
      'ID': item.id,
      'Название': item.name,
      'Адрес': item.address,
      'Категория': item.category,
      'Сейсмическая оценка': translateSeismic(item.seismic_eval),
      'Государственный объект': item.public_object,
      'Этажи': item.floors,
      'Койки': item.beds,
      'Места': item.seats,
      'Тип': item.type,
      'Частичное обрушение': translateZone(item.partial_collapse_zone),
      'Сильное обрушение': translateZone(item.strong_collapse_zone),
      'Риск селей': translateMudflow(item.mudflow_risk),
      'Пожарная сетка': translateZone(item.fire_grid_color),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'ПППН данные'
    );

    const widths = Object.keys(exportData[0]).map((key) => {
      const length = Math.max(
        key.length,
        ...exportData.map((row) =>
          String(row[key] ?? '').length
        )
      );

      return {
        wch: Math.min(length + 2, 50),
      };
    });

    worksheet['!cols'] = widths;

    XLSX.writeFile(
      workbook,
      `pppn_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`
    );
  };

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));
  };

  const resetFilters = () => {
  setSearchTerm('');

  setFilters({
    category: [],
    seismic_eval: [],
    public_object: [],
    type: [],
    partial_collapse_zone: [],
    strong_collapse_zone: [],
    mudflow_risk: [],
    fire_grid_color: [],
  });

  if (onPPPNSelect) {
    onPPPNSelect(null);
  }
};

  if (loading) {
    return <div className="p-4 text-center text-gray-500">Загрузка данных таблицы...</div>;
  }

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-200 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex flex-col">
            <h3 className="font-bold text-gray-800 text-md">Реестр ПППН</h3>
            <p className="text-gray-800 text-[12px]">Показано {currentFilteredData.length} объектов</p>
          </div>

          <input
            type="text"
            placeholder="Поиск по названию или адресу..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 w-72"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">

          <button
            onClick={() => setShowFilters(true)}
            className="w-full px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
          >
            Фильтры
          </button>


          <button
            onClick={exportToExcel}
            disabled={currentFilteredData.length === 0}
            className="w-full px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white text-sm font-medium transition"
          >
            Excel ({currentFilteredData.length})
          </button>

          <button
            onClick={resetFilters}
            className="w-full px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition"
          >
            Сбросить
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-5 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-xl text-gray-900">
                  Фильтры ПППН
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Найдено объектов: {currentFilteredData.length}
                </p>
              </div>

              <button
                onClick={() => setShowFilters(false)}
                className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="p-5 grid grid-cols-2 gap-5">
              <FilterGroup
                title="Категория объекта"
                values={filterOptions.categories}
                selected={filters.category}
                onChange={(value) =>
                  toggleFilter('category', value)
                }
              />

              <FilterGroup
                title="Сейсмическая оценка"
                values={filterOptions.seismic}
                selected={filters.seismic_eval}
                onChange={(value) =>
                  toggleFilter('seismic_eval', value)
                }
                translate={translateSeismic}
              />

              <FilterGroup
                title="Государственный объект"
                values={filterOptions.publicObjects}
                selected={filters.public_object}
                onChange={(value) =>
                  toggleFilter('public_object', value)
                }
              />

              <FilterGroup
                title="Тип"
                values={filterOptions.types}
                selected={filters.type}
                onChange={(value) =>
                  toggleFilter('type', value)
                }
              />

              <FilterGroup
                title="Зона частичного обрушения"
                values={filterOptions.partialCollapse}
                selected={filters.partial_collapse_zone}
                onChange={(value) =>
                  toggleFilter('partial_collapse_zone', value)
                }
                translate={translateZone}
              />

              <FilterGroup
                title="Зона сильного обрушения"
                values={filterOptions.strongCollapse}
                selected={filters.strong_collapse_zone}
                onChange={(value) =>
                  toggleFilter('strong_collapse_zone', value)
                }
                translate={translateZone}
              />

              <FilterGroup
                title="Риск селевых потоков"
                values={filterOptions.mudflow}
                selected={filters.mudflow_risk}
                onChange={(value) =>
                  toggleFilter('mudflow_risk', value)
                }
                translate={translateMudflow}
              />

              <FilterGroup
                title="Пожарная сетка"
                values={filterOptions.fireGrid}
                selected={filters.fire_grid_color}
                onChange={(value) =>
                  toggleFilter('fire_grid_color', value)
                }
                translate={translateZone}
              />
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end gap-2">
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm"
              >
                Сбросить
              </button>

              <button
                onClick={() => setShowFilters(false)}
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium"
              >
                Применить
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-y-auto overflow-x-hidden flex-1">
        <div
          className="grid gap-1 px-3 py-2 bg-gray-50 border-b-2 border-gray-200 text-xs font-semibold text-gray-500 sticky top-0 z-10"
          style={{
            gridTemplateColumns: 'minmax(0, 1fr) 45px 45px 45px 40px',
          }}
        >
          <div>Адрес</div>
          <div className="text-center">Этажи</div>
          <div className="text-center">Койки</div>
          <div className="text-center">Места</div>
          <div className="text-center">Тип</div>
        </div>

        {currentFilteredData.map((item) => {
          const isSelected =
            String(selectedPPPN?.id) === String(item.id);

          return (
            <div
              key={item.id}
              ref={
                isSelected
                  ? selectedRowRef
                  : null
              }
              onClick={() => onPPPNSelect(item)}
              className={`
                grid gap-1 px-3 py-3 border-b
                cursor-pointer text-sm items-center transition
                border-l-4

                ${
                  isSelected
                    ? 'bg-green-100 border-b-green-200 border-l-green-500 shadow-sm'
                    : 'bg-white border-b-gray-100 border-l-transparent hover:bg-gray-50'
                }
              `}
              style={{
                gridTemplateColumns:
                  'minmax(0, 1fr) 45px 45px 45px 40px',
              }}
            >
              <div
                className="truncate text-gray-800"
                title={item.address}
              >
                {item.address}
              </div>

              <div className="text-center text-gray-600">
                {item.floors}
              </div>

              <div className="text-center text-gray-600">
                {item.beds}
              </div>

              <div className="text-center text-gray-600">
                {item.seats}
              </div>

              <div
                className="text-center"
                title={item.type}
              >
                {item.type === 'Существующий'
                  ? '✅'
                  : '📍'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const FilterGroup = ({
  title,
  values,
  selected,
  onChange,
  translate = (value) => value,
}) => {
  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <h4 className="font-semibold text-sm text-gray-800 mb-3">
        {title}
      </h4>

      <div className="space-y-2">
        {values.map((value) => (
          <label
            key={value}
            className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selected.includes(value)}
              onChange={() => onChange(value)}
              className="w-4 h-4"
            />

            {translate(value)}
          </label>
        ))}
      </div>
    </div>
  );
};

export default PPPNTable;