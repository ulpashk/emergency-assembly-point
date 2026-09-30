"use client"

import { Link, useLocation } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { useState, useEffect } from "react"
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose} from "./ui/dialog"

export default function Header() {
  const [openDropDown, setOpenDropDown] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation();
  const isActive = (path) => location.pathname === path
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false)

//   useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 10)
//     }
//     window.addEventListener("scroll", handleScroll)
//     return () => window.removeEventListener("scroll", handleScroll)
//   }, [])

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (!event.target.closest(".dropdown-container")) {
//         setOpenDropDown(false)
//       }
//     }
//     document.addEventListener("click", handleClickOutside)
//     return () => document.removeEventListener("click", handleClickOutside)
//   }, [])

  const navigationItems = [
    { to: "/", label: "Рекомендованные ПППН" },
    { to: "/filter", label: "Фильтр ПППН" },
    { to: "/meeting-places", label: "Места сбора"},
    { to: "/sel-flows", label: "Селевые потоки"},
    { to: "/fire-hazards", label: "Пожароопасные места"},
  ]

  const getCurrentPage = () => {
    switch (location.pathname) {
      case '/':
        return 'recommended-pppn';

      case '/filter':
        return 'recommendations';

      case '/meeting-places':
        return 'buffers';

      case '/sel-flows':
        return 'sel-flows';

      case '/fire-hazards':
        return 'fire-hazards';

      default:
        return 'recommended-pppn';
    }
  };

  const currentPage = getCurrentPage();

  const getPageInfo = (page) => {
    switch (page) {
      case 'recommended-pppn':
        return {
          title: 'Рекомендованные ПППН',
          description:
            'Система категоризации рекомендуемых пунктов приема пострадавшего населения с поэтапным планом внедрения',

          sections: [
            {
              title: 'Методология категоризации',
              content: [
                'Категоризация основана на трёх ключевых критериях:',
                '• Прошёл ли объект сейсмическую оценку',
                '• Является ли объект государственной собственностью',
                '• Доступность общественного транспорта для категорий 1 и 2',
                '',
                'Логика распределения по категориям:',
                '• Категория 1: объект прошёл сейсмооценку, является государственным и имеет транспортную доступность',
                '• Категория 2: объект прошёл сейсмооценку, является частным и имеет транспортную доступность',
                '• Категория 3: все остальные объекты',
                '',
                'Транспортная доступность:',
                '• Наличие остановок общественного транспорта в радиусе 300 метров',
                '• Анализ применяется только к рекомендуемым объектам',
              ],
            },
          ],
        };

      case 'recommendations':
        return {
          title: 'Фильтр ПППН',
          description:
            'Интерактивный инструмент для подбора ПППН по различным параметрам и сценариям чрезвычайных ситуаций',

          sections: [
            {
              title: 'Назначение фильтра',
              content: [
                'Фильтрация объектов выполняется по нескольким критериям:',
                '• Тип объекта: существующий или рекомендуемый ПППН',
                '• Категория объекта',
                '• Категория по оценке',
                '• Сейсмическая оценка',
                '• Государственный или частный объект',
                '• Вместимость объекта',
                '• Этажность',
                '• Зоны частичного и сильного обрушения',
                '• Селевая опасность',
                '• Пожарный риск',
                '',
                'Отфильтрованные объекты автоматически отображаются на карте.',
                'Выбранный объект синхронизируется между таблицей и картой.',
                'Для выбранного ПППН отображаются ближайшие маршруты общественного транспорта.',
              ],
            },
          ],
        };

      case 'buffers':
        return {
          title: 'Места сбора',
          description:
            'Анализ безопасных зон временного размещения населения при различных сценариях сейсмического воздействия',

          sections: [
            {
              title: 'Частичное обрушение',
              content: [
                'Сценарий моделирует осыпание облицовки и фасадных элементов зданий.',
                '• Используются 10-метровые буферные зоны вокруг зданий',
                '• Зеленая зона: покрытие менее 68%',
                '• Оранжевая зона: покрытие 68–87%',
                '• Красная зона: покрытие 88% и более',
              ],
            },
            {
              title: 'Сильное обрушение',
              content: [
                'Сценарий моделирует полное или частичное разрушение зданий.',
                '• Используются динамические зоны разрушения',
                '• Зеленая зона: покрытие менее 52%',
                '• Оранжевая зона: покрытие 52–71%',
                '• Красная зона: покрытие 72% и более',
                '• Анализируется доступность существующих и рекомендуемых ПППН',
              ],
            },
          ],
        };

      case 'sel-flows':
        return {
          title: 'Селевые потоки',
          description:
            'Анализ расположения ПППН относительно смоделированных траекторий селевых потоков',

          sections: [
            {
              title: 'Методология моделирования',
              content: [
                'Этап 1. Создание цифровой модели рельефа',
                '• Анализ высот, уклонов и направлений стока',
                '',
                'Этап 2. Имитация водных потоков',
                '• Размещение виртуальных источников воды на критических точках склонов',
                '• Моделирование движения воды по пути наименьшего сопротивления',
                '',
                'Этап 3. Определение траекторий селевых потоков',
                '• Построение непрерывных траекторий от горных склонов к предгорной равнине',
                '',
                'Этап 4. Анализ угроз для ПППН',
                '• Расчёт минимального расстояния от каждого ПППН до селевого потока',
                '• ПППН считается находящимся под угрозой при расстоянии до 200 м',
              ],
            },
          ],
        };

      case 'fire-hazards':
        return {
          title: 'Пожароопасные места',
          description:
            'Анализ пожарной опасности на основе исторических данных о пожарах и численности населения',

          sections: [
            {
              title: 'Методология анализа',
              content: [
                'Этап 1. Расчёт коэффициента пожарной опасности',
                '• Подсчитывается количество пожаров в каждом участке',
                '• Рассчитывается показатель: (количество пожаров ÷ население) × 1000',
                '• Получается количество пожаров на 1000 жителей',
                '',
                'Этап 2. Цветовое зонирование',
                '• Зеленая зона — низкий риск',
                '• Оранжевая зона — средний риск',
                '• Красная зона — высокий риск',
                '',
                'Этап 3. Сопоставление с ПППН',
                '• Координаты ПППН накладываются на карту пожарного риска',
                '• Для каждого объекта определяется соответствующая зона',
                '• Оранжевые и красные зоны относятся к зонам риска',
              ],
            },
          ],
        };

      default:
        return {
          title: 'Методология',
          description: '',
          sections: [],
        };
    }
  };

  const pageInfo = getPageInfo(currentPage);

  return (
    <>
    <header
      className={`pl-4 pr-4 sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-white shadow-md border-b-2 border-[#c1d3ff]"
          : "bg-white border-b border-[#e8e8e8]"
      }`}
    >
      <div className="flex h-14 sm:h-14 w-full justify-between items-center px-2">
        <div className="flex items-center gap-3 sm:gap-4">

          <div className="min-w-0">
            <h1 className="text-m sm:text-base font-bold text-[#1b1b1b] truncate">
              Расположение мест сбора при ЧС
            </h1>
          </div>

        </div>

        <div className="flex items-center gap-3">
          <nav className="hidden lg:flex items-center gap-2">
              <button
                onClick={() => setIsMethodologyOpen(true)}
                className="rounded-md border border-green-500 text-green-600 font-semibold px-3 py-1.5 text-xs hover:bg-green-50 cursor-pointer"
              >
                Методология
              </button>

            {navigationItems.map((item) => {
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isActive(item.to)
                      ? "bg-green-600 text-white"
                      : "bg-transparent text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex lg:hidden items-center gap-2">
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={() => {
                  setIsMethodologyOpen(true);
                  setMobileMenu(false);
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold border-green-500 text-green-600 hover:bg-green-50 border border-transparent transition-colors w-full text-left"
              >
                <span>Методология</span>
              </button>

              <button
                onClick={() => setMobileMenu(!mobileMenu)}
                className={`rounded-lg p-2 transition-all duration-200 border ${
                  mobileMenu
                    ? "bg-[#ebf1ff] text-[#3772ff] border-[#c1d3ff]"
                    : "text-[#283353] hover:bg-[#ebf1ff] border-transparent hover:border-[#c1d3ff]"
                }`}
              >
                {mobileMenu ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {mobileMenu && (
        <div className="lg:hidden border-t border-[#e8e8e8] bg-white animate-in slide-in-from-top-2 duration-300">
          <div className="py-3 px-4 space-y-2">
            {navigationItems.map((item) => {
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenu(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors ${
                    isActive(item.to)
                      ? "bg-gradient-to-r from-[#3772ff] to-[#2956bf] text-white shadow-md"
                      : "text-[#283353] hover:bg-[#ebf1ff] border border-transparent hover:border-[#c1d3ff]"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </header>

    <Dialog
      open={isMethodologyOpen}
      onOpenChange={setIsMethodologyOpen}
    >
      <DialogContent
        className="
          max-w-5xl
          h-[82vh]
          flex
          flex-col
          overflow-hidden
          text-left
        "
      >
        {/* HEADER */}
        <DialogHeader className="relative shrink-0 bg-white">
          <DialogTitle className="text-xl font-semibold text-gray-900 pr-10">
            Методология — {pageInfo.title}
          </DialogTitle>

          <DialogClose
            onOpenChange={setIsMethodologyOpen}
          />
        </DialogHeader>


        {/* SCROLL CONTENT */}
        <div className="flex-1 overflow-y-auto px-9 py-6">

          {pageInfo.description && (
            <>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Цель
              </h3>

              <p className="text-sm leading-6 text-gray-700 mb-8 max-w-4xl">
                {pageInfo.description}
              </p>
            </>
          )}


          {pageInfo.sections.map((section, sectionIndex) => (
            <div
              key={sectionIndex}
              className="mb-8"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {section.title}
              </h3>

              <div className="space-y-1.5">
                {section.content.map((item, index) => {
                  if (!item) {
                    return (
                      <div
                        key={index}
                        className="h-2"
                      />
                    );
                  }

                  const isBullet =
                    item.trim().startsWith('•');

                  return (
                    <div
                      key={index}
                      className={
                        isBullet
                          ? 'flex gap-3 pl-2 text-sm leading-6 text-gray-700'
                          : 'text-sm leading-6 text-gray-700 font-medium mt-3'
                      }
                    >
                      {isBullet ? (
                        <>
                          <span className="text-gray-900 shrink-0">
                            •
                          </span>

                          <span>
                            {item.replace(/^•\s*/, '')}
                          </span>
                        </>
                      ) : (
                        item
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

        </div>
      </DialogContent>
    </Dialog>
    </>
  )
}
