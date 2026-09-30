import SelFlowsMap from '../components/selFlows/SelFlowsMap';
import SelFlowsLegend from '../components/selFlows/SelFlowsLegend';
import SelFlowsInfoCards from '../components/selFlows/SelFlowsInfoCards';
import SelFlowsCharts from '../components/selFlows/SelFlowsCharts';

const SelFlowsPage = () => {
  return (
    <div className="w-full h-full flex flex-col gap-4 p-4">

      <SelFlowsInfoCards />

      <div className="flex flex-1 min-h-0 gap-4">

        <div className="relative w-2/3 h-full rounded-xl overflow-hidden border border-gray-200">
          <SelFlowsMap />
          <SelFlowsLegend />
        </div>

        <div className="w-1/3 h-full min-w-0 overflow-y-auto">
          <SelFlowsCharts />
        </div>

      </div>

    </div>
  );
};

export default SelFlowsPage;