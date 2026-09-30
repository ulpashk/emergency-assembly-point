import FireHazardsMap from '../components/fireHazards/FireHazardsMap';
import FireHazardsLegend from '../components/fireHazards/FireHazardsLegend';
import FireHazardsInfoCards from '../components/fireHazards/FireHazardsInfoCards';
import FireHazardsCharts from '../components/fireHazards/FireHazardsCharts';

const FireHazardsPage = () => {
  return (
    <div className="w-full h-full flex flex-col gap-4 p-4">

      <FireHazardsInfoCards />

      <div className="flex flex-1 min-h-0 gap-4">
        <div className="relative w-2/3 h-full rounded-xl overflow-hidden border border-gray-200">
          <FireHazardsMap />
          <FireHazardsLegend />
        </div>
        <div className="w-1/3 h-full min-w-0 overflow-y-auto">
          <FireHazardsCharts />
        </div>
      </div>
    </div>
  );
};

export default FireHazardsPage;