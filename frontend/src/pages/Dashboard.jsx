import React from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="page dashboard">
            <h1>Quotation Comparison Tool</h1>
            <p>Upload your ITS and quotations to generate a side-by-side comparison</p>
            <button className="cta-button" onClick={() => navigate('/upload')}>
                Start New Comparison
            </button>
        </div>
    );
};

export default Dashboard;
