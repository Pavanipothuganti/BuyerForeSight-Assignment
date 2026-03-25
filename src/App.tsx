import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import UserDetail from './pages/UserDetail';

const App: React.FC = () => {
    return (
        <Router>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/20">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/user/:id" element={<UserDetail />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
