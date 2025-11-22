import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    getComparison,
    extractAll,
    updateITSLineItem,
    updateQuotationLineItem,
    confirmAllData,
} from '../services/api';

const Review = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('its');
    const [itsItems, setItsItems] = useState([]);
    const [quotationItems, setQuotationItems] = useState([]);
    const [statusMessage, setStatusMessage] = useState('');
    const [statusType, setStatusType] = useState('');
    const [editingItem, setEditingItem] = useState(null);
    const [confirming, setConfirming] = useState(false);

    useEffect(() => {
        loadReviewData();
    }, [sessionId]);

    const loadReviewData = async () => {
        try {
            // Get comparison session to retrieve ITS and quotation IDs
            const sessionResponse = await getComparison(sessionId);
            const its_id = sessionResponse.data.its_id;
            const quotation_ids = sessionResponse.data.quotations?.map(q => q.id) || [];

            // Extract data from PDFs
            const extractResponse = await extractAll(its_id, quotation_ids);

            if (extractResponse.data?.its?.line_items) {
                setItsItems(extractResponse.data.its.line_items);
            }
            if (extractResponse.data?.quotations) {
                setQuotationItems(extractResponse.data.quotations);
            }
            setLoading(false);
        } catch (error) {
            setStatusMessage('Failed to load review data: ' + error.message);
            setStatusType('error');
            setLoading(false);
        }
    };

    const handleSaveItem = async (itemId, updatedData, isIts) => {
        try {
            if (isIts) {
                await updateITSLineItem(sessionId, itemId, updatedData);
                setItsItems(
                    itsItems.map((item) => (item.id === itemId ? { ...item, ...updatedData } : item))
                );
            } else {
                await updateQuotationLineItem(sessionId, itemId, updatedData);
                // Update in quotation items array
            }
            setEditingItem(null);
            setStatusMessage('Item updated successfully');
            setStatusType('success');
        } catch (error) {
            setStatusMessage('Failed to update item: ' + error.message);
            setStatusType('error');
        }
    };

    const handleConfirm = async () => {
        setConfirming(true);
        try {
            await confirmAllData(sessionId);
            setStatusMessage('All data confirmed. Generating comparison...');
            setStatusType('success');
            setTimeout(() => navigate(`/comparison/${sessionId}`), 1500);
        } catch (error) {
            setStatusMessage('Failed to confirm data: ' + error.message);
            setStatusType('error');
            setConfirming(false);
        }
    };

    if (loading) {
        return (
            <div className="page">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading extracted data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <h1>Review & Correct Extracted Data</h1>

            {statusMessage && (
                <div className={`status-message ${statusType}`}>{statusMessage}</div>
            )}

            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'its' ? 'active' : ''}`}
                    onClick={() => setActiveTab('its')}
                >
                    ITS Items
                </button>
                {quotationItems.map((q, idx) => (
                    <button
                        key={idx}
                        className={`tab ${activeTab === `quotation-${idx}` ? 'active' : ''}`}
                        onClick={() => setActiveTab(`quotation-${idx}`)}
                    >
                        {q.supplier_name || `Supplier ${idx + 1}`}
                    </button>
                ))}
            </div>

            {activeTab === 'its' && (
                <div className="tab-content active">
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Item Name</th>
                                    <th>Specification</th>
                                    <th>Price</th>
                                    <th>Quality</th>
                                    <th>Delivery</th>
                                    <th>Warranty</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {itsItems.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            {editingItem?.id === item.id ? (
                                                <input
                                                    type="text"
                                                    value={editingItem.item_name}
                                                    onChange={(e) =>
                                                        setEditingItem({
                                                            ...editingItem,
                                                            item_name: e.target.value,
                                                        })
                                                    }
                                                />
                                            ) : (
                                                item.item_name
                                            )}
                                        </td>
                                        <td>
                                            {editingItem?.id === item.id ? (
                                                <input
                                                    type="text"
                                                    value={editingItem.specification}
                                                    onChange={(e) =>
                                                        setEditingItem({
                                                            ...editingItem,
                                                            specification: e.target.value,
                                                        })
                                                    }
                                                />
                                            ) : (
                                                item.specification
                                            )}
                                        </td>
                                        <td>{item.price || 'N/A'}</td>
                                        <td>{item.quality || 'N/A'}</td>
                                        <td>{item.delivery_period || 'N/A'}</td>
                                        <td>{item.warranty || 'N/A'}</td>
                                        <td>
                                            {editingItem?.id === item.id ? (
                                                <>
                                                    <button
                                                        className="secondary"
                                                        onClick={() =>
                                                            handleSaveItem(
                                                                item.id,
                                                                editingItem,
                                                                true
                                                            )
                                                        }
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        className="danger"
                                                        onClick={() => setEditingItem(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    className="secondary"
                                                    onClick={() => setEditingItem(item)}
                                                >
                                                    Edit
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {quotationItems.map((quotation, qIdx) => (
                <div
                    key={qIdx}
                    className={`tab-content ${activeTab === `quotation-${qIdx}` ? 'active' : ''}`}
                >
                    <h3>{quotation.supplier_name || `Supplier ${qIdx + 1}`}</h3>
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Item Name</th>
                                    <th>Specification</th>
                                    <th>Price</th>
                                    <th>Quality</th>
                                    <th>Delivery</th>
                                    <th>Warranty</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quotation.line_items.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.item_name}</td>
                                        <td>{item.specification}</td>
                                        <td>{item.price || 'N/A'}</td>
                                        <td>{item.quality || 'N/A'}</td>
                                        <td>{item.delivery_period || 'N/A'}</td>
                                        <td>{item.warranty || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}

            <div className="button-group">
                <button onClick={handleConfirm} disabled={confirming}>
                    {confirming ? 'Confirming...' : 'Confirm & Generate Comparison'}
                </button>
            </div>
        </div>
    );
};

export default Review;
