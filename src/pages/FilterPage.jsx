"use client";

import { useState, useEffect } from "react";
import FilterMap from "../components/FilterPage/FilterMap";
import PPPNTable from "../components/FilterPage/PPPNTable";
import SelectedPPPNCard from "../components/FilterPage/SelectedPPPNCard";
import { findRoutesInRadius, groupRoutesByNumber } from "../utils/geoUtils"; 

export default function FilterPage() {
  const [selectedPPPN, setSelectedPPPN] = useState(null);
  const [filteredPPPN, setFilteredPPPN] = useState([]);

  const [allRoutesData, setAllRoutesData] = useState(null);
  const [nearbyRoutes, setNearbyRoutes] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/transport_routes.geojson`)
      .then(res => res.json())
      .then(data => {
        setAllRoutesData(data);
      })
      .catch(err => console.error("Ошибка загрузки маршрутов:", err));
  }, []);

  useEffect(() => {
    if (!selectedPPPN || !allRoutesData) {
      setNearbyRoutes([]);
      return;
    }

    const [lat, lng] = selectedPPPN.coordinates;
    const pointLngLat = [lng, lat];

    const routesInRadius = findRoutesInRadius(
      pointLngLat,
      allRoutesData.features,
      300
    );

    const groupedRoutes = groupRoutesByNumber(routesInRadius);
    setNearbyRoutes(groupedRoutes);
  }, [selectedPPPN, allRoutesData]);

  return (
    <div className="relative h-full w-full overflow-hidden flex">
      <div className="absolute inset-0 z-0">
        <FilterMap 
          filteredPPPN={filteredPPPN} 
          selectedPPPN={selectedPPPN}
          nearbyRoutes={nearbyRoutes}
          onPPPNSelect={setSelectedPPPN} 
        />
      </div>

      <div className="absolute top-6 right-6 z-10 w-[480px] h-[calc(100vh-120px)] pointer-events-auto">
        <PPPNTable 
          onPPPNSelect={setSelectedPPPN}
          onFilteredPPPNChange={setFilteredPPPN}
          selectedPPPN={selectedPPPN}
        />
      </div>

      <SelectedPPPNCard 
        selectedPPPN={selectedPPPN} 
        nearbyRoutes={nearbyRoutes} 
        onClose={() => setSelectedPPPN(null)}
      />
    </div>
  );
}