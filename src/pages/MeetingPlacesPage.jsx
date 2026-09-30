import React, { useState } from 'react';

import MeetingPlacesMap from '../components/meetingPlaces/MeetingPlacesMap';
import MeetingPlacesRiskSwitcher from '../components/meetingPlaces/MeetingPlacesRiskSwitcher';
import MeetingPlacesLegend from '../components/meetingPlaces/MeetingPlacesLegend';
import MeetingPlacesInfoCards from '../components/meetingPlaces/MeetingPlacesInfoCards';
import MeetingPlacesCharts from '../components/meetingPlaces/MeetingPlacesCharts';

const MeetingPlacesPage = () => {
  const [riskLevel, setRiskLevel] = useState('partial');

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4">
      <MeetingPlacesInfoCards riskLevel={riskLevel} />

      <div className="flex flex-1 min-h-0 gap-4">
        <div className="relative w-2/3 h-full rounded-xl overflow-hidden">
          <MeetingPlacesMap riskLevel={riskLevel} />

          <MeetingPlacesRiskSwitcher
            riskLevel={riskLevel}
            onChange={setRiskLevel}
          />

          <MeetingPlacesLegend
            riskLevel={riskLevel}
          />
        </div>

        <div className="w-1/3 h-full overflow-y-auto">
          <MeetingPlacesCharts riskLevel={riskLevel} />
        </div>
      </div>
    </div>
  );
};

export default MeetingPlacesPage;