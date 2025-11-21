import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComparison } from '../services/api';

const Comparison = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const [comparison, setComparison] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState('');

    useEffect(() => {
        loadComparison();
    }, [sessionId]);

    const loadComparison = async () => {
        try {
            const response = await getComparison(sessionId);
            setComparison(response.data);
            setLoading(false);
        } catch (error) {
            setStatusMessage('Failed to load comparison: ' + error.message);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="page">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Generating comparison...</p>
                </div>
            </div>
        );
    }

    if (!comparison) {
        return (
            <div className="page">
                <h1>Comparison</h1>
                <div className="error-container">{statusMessage}</div>
            </div>
        );
    }

    return (
        <div className="page">
            <h1>Quotation Comparison Results</h1>

            <div className="table-wrapper">
                <table className="comparison-table">
                    <thead>
                        <tr>
                            <th>ITS Items</th>
                            {comparison.quotations.map((q) => (
                                <th key={q.id}>{q.supplier_name}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {comparison.its_items.map((itsItem) => (
                            <tr key={itsItem.id}>
                                <td className="item-cell">
                                    <strong>{itsItem.item_name}</strong>
                                    <br />
                                    <small>{itsItem.specification}</small>
                                    {itsItem.price && (
                                        <>
                                            <br />
                                            <small>Price: {itsItem.price}</small>
                                        </>
                                    )}
                                    {itsItem.quality && (
                                        <>
                                            <br />
                                            <small>Quality: {itsItem.quality}</small>
                                        </>
                                    )}
                                    {itsItem.delivery_period && (
                                        <>
                                            <br />
                                            <small>Delivery: {itsItem.delivery_period}</small>
                                        </>
                                    )}
                                    {itsItem.warranty && (
                                        <>
                                            <br />
                                            <small>Warranty: {itsItem.warranty}</small>
                                        </>
                                    )}
                                </td>
                                {comparison.quotations.map((quotation) => {
                                    const matchingItem = quotation.matching_items[itsItem.id];
                                    const cellClass = matchingItem
                                        ? matchingItem.is_compliant
                                            ? 'compliant-cell'
                                            : 'non-compliant-cell'
                                        : 'na-cell';

                                    return (
                                        <td key={quotation.id} className={cellClass}>
                                            {matchingItem ? (
                                                <>
                                                    <strong>{matchingItem.item_name}</strong>
                                                    <br />
                                                    <small>{matchingItem.specification}</small>
                                                    {matchingItem.price && (
                                                        <>
                                                            <br />
                                                            <small>Price: {matchingItem.price}</small>
                                                        </>
                                                    )}
                                                    {matchingItem.quality && (
                                                        <>
                                                            <br />
                                                            <small>Quality: {matchingItem.quality}</small>
                                                        </>
                                                    )}
                                                    {matchingItem.delivery_period && (
                                                        <>
                                                            <br />
                                                            <small>Delivery: {matchingItem.delivery_period}</small>
                                                        </>
                                                    )}
                                                    {matchingItem.warranty && (
                                                        <>
                                                            <br />
                                                            <small>Warranty: {matchingItem.warranty}</small>
                                                        </>
                                                    )}
                                                    {!matchingItem.is_compliant && (
                                                        <>
                                                            <br />
                                                            <span className="warning-badge">⚠ Non-Compliant</span>
                                                        </>
                                                    )}
                                                </>
                                            ) : (
                                                <span style={{ fontWeight: 'bold' }}>NA</span>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="button-group">
                <button onClick={() => navigate('/')}>Back to Dashboard</button>
            </div>

            <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                <h3>Legend</h3>
                <p>
                    <span style={{ display: 'inline-block', backgroundColor: '#d4edda', padding: '5px 10px', marginRight: '10px', borderRadius: '3px' }}>
                        Green
                    </span>
                    Specification meets or exceeds requirement
                </p>
                <p>
                    <span style={{ display: 'inline-block', backgroundColor: '#f8d7da', padding: '5px 10px', marginRight: '10px', borderRadius: '3px' }}>
                        Red/Light Red
                    </span>
                    Specification is below requirement
                </p>
                <p>
                    <span style={{ display: 'inline-block', backgroundColor: '#ffcccc', padding: '5px 10px', marginRight: '10px', borderRadius: '3px' }}>
                        Light Red
                    </span>
                    Item not found in quotation (NA)
                </p>
            </div>
        </div>
    );
};

export default Comparison;
