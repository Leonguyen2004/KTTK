import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage } from './components/HomePage';
import { UtilityReadingPage } from './components/UtilityReadingPage';
import { CreateInvoicePage } from './components/CreateInvoicePage';
import { CustomerPage } from './components/CustomerPage';
import { CustomerRevenueStatsPage } from './components/CustomerRevenueStatsPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/readings" element={<UtilityReadingPage />} />
        <Route path="/invoices" element={<CreateInvoicePage />} />
        <Route path="/customers" element={<CustomerPage />} />
        <Route path="/stats/customers-revenue" element={<CustomerRevenueStatsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
