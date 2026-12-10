import './App.css';

import {
  BrowserRouter as Router,
  Routes,
  Route
} from 'react-router-dom';

import Header from './components/Header';
import HomePage from './pages/HomePage';
import FilterPage from './pages/FilterPage';
import MeetingPlacesPage from './pages/MeetingPlacesPage';
import SelFlowsPage from './pages/SelFlowsPage';
import FireHazardsPage from './pages/FireHazardsPage';

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <div className="App h-full w-full flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route
              path="/"
              element={<HomePage />}
            />

            <Route
              path="/filter"
              element={<FilterPage />}
            />

            <Route
              path="/meeting-places"
              element={<MeetingPlacesPage />}
            />

            <Route
              path="/sel-flows"
              element={<SelFlowsPage />}
            />

            <Route
              path="/fire-hazards"
              element={<FireHazardsPage />}
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;