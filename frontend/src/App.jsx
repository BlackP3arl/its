import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './styles/App.css';

import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Review from './pages/Review';
import Comparison from './pages/Comparison';

function App() {
    return (
        <Router>
            <header>
                <div className="container">
                    <h1>Quotation Comparison Tool</h1>
                </div>
            </header>

            <main className="container">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/upload" element={<Upload />} />
                    <Route path="/review/:sessionId" element={<Review />} />
                    <Route path="/comparison/:sessionId" element={<Comparison />} />
                </Routes>
            </main>
        </Router>
    );
}

export default App;
