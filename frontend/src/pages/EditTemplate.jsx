import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { templatesAPI, featuresAPI } from '../services/api'
import './CreateTemplate.css'

function EditTemplate() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [template, setTemplate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [features, setFeatures] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showFeatureSearch, setShowFeatureSearch] = useState(false)
  const [currentItemIndex, setCurrentItemIndex] = useState(null)

  const [formData, setFormData] = useState({
    template_description: '',
    template_body: [{ item_name: '', features: [] }],
  })

  useEffect(() => {
    loadTemplate()
    loadFeatures()
  }, [id])

  useEffect(() => {
    if (searchTerm !== undefined) {
      loadFeatures()
    }
  }, [searchTerm])

  const loadTemplate = async () => {
    try {
      setLoading(true)
      const response = await templatesAPI.getById(id)
      setTemplate(response.data)
      setFormData({
        template_description: response.data.template_description || '',
        template_body: response.data.template_body || [{ item_name: '', features: [] }],
      })
      setError(null)
    } catch (err) {
      setError('Failed to load template')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const loadFeatures = async () => {
    try {
      const response = await featuresAPI.getAll(searchTerm || undefined)
      setFeatures(response.data)
    } catch (err) {
      console.error('Failed to load features:', err)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (itemIndex, field, value) => {
    setFormData((prev) => {
      const newBody = [...prev.template_body]
      newBody[itemIndex] = { ...newBody[itemIndex], [field]: value }
      return { ...prev, template_body: newBody }
    })
  }

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      template_body: [
        ...prev.template_body,
        { item_name: '', features: [] },
      ],
    }))
  }

  const removeItem = (itemIndex) => {
    if (formData.template_body.length > 1) {
      setFormData((prev) => ({
        ...prev,
        template_body: prev.template_body.filter((_, index) => index !== itemIndex),
      }))
    }
  }

  const openFeatureSearch = (itemIndex) => {
    setCurrentItemIndex(itemIndex)
    setShowFeatureSearch(true)
    setSearchTerm('')
  }

  const addFeatureToItem = (feature, event) => {
    // Prevent event propagation and default behavior
    if (event) {
      event.preventDefault()
      event.stopPropagation()
    }
    
    if (currentItemIndex === null) return
    
    // Use functional update to check duplicates and add feature atomically
    let wasDuplicate = false
    setFormData((prev) => {
      const newBody = [...prev.template_body]
      const item = newBody[currentItemIndex]
      
      // Ensure features array exists
      if (!item.features) {
        item.features = []
      }
      
      // Check for duplicates within the state update (using current state)
      const isDuplicate = item.features.some(f => f.feature_id === feature.id)
      
      if (isDuplicate) {
        wasDuplicate = true
        // Return previous state unchanged if duplicate
        return prev
      }
      
      // Add the feature (create new array to avoid mutation)
      const newFeatures = [...item.features, {
        feature_id: feature.id,
        feature_name: feature.feature_name,
        feature_configuration: feature.feature_configuration,
      }]
      
      item.features = newFeatures
      
      return { ...prev, template_body: newBody }
    })
    
    // Handle duplicate alert and modal closing
    if (wasDuplicate) {
      alert('This feature is already added to this item')
    } else {
      // Close modal only if feature was successfully added
      setShowFeatureSearch(false)
      setCurrentItemIndex(null)
    }
  }

  const removeFeatureFromItem = (itemIndex, featureIndex) => {
    setFormData((prev) => {
      const newBody = [...prev.template_body]
      newBody[itemIndex].features = newBody[itemIndex].features.filter(
        (_, index) => index !== featureIndex
      )
      return { ...prev, template_body: newBody }
    })
  }

  // Drag and drop handlers for reordering features
  const [draggedFeatureIndex, setDraggedFeatureIndex] = useState(null)
  const [draggedItemIndex, setDraggedItemIndex] = useState(null)

  const handleDragStart = (itemIndex, featureIndex) => {
    setDraggedFeatureIndex(featureIndex)
    setDraggedItemIndex(itemIndex)
  }

  const handleDragOver = (e) => {
    e.preventDefault() // Allow drop
  }

  const handleDrop = (itemIndex, dropFeatureIndex) => {
    if (draggedItemIndex === null || draggedFeatureIndex === null) return
    if (draggedItemIndex !== itemIndex) return // Only allow reordering within same item
    
    if (draggedFeatureIndex === dropFeatureIndex) {
      // Dropped on itself, no change needed
      setDraggedFeatureIndex(null)
      setDraggedItemIndex(null)
      return
    }

    setFormData((prev) => {
      const newBody = [...prev.template_body]
      const features = [...newBody[itemIndex].features]
      
      // Remove dragged feature from its original position
      const [draggedFeature] = features.splice(draggedFeatureIndex, 1)
      
      // Insert at new position
      features.splice(dropFeatureIndex, 0, draggedFeature)
      
      newBody[itemIndex].features = features
      return { ...prev, template_body: newBody }
    })

    setDraggedFeatureIndex(null)
    setDraggedItemIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedFeatureIndex(null)
    setDraggedItemIndex(null)
  }

  const handleFeatureConfigurationChange = (itemIndex, featureIndex, value) => {
    setFormData((prev) => {
      const newBody = [...prev.template_body]
      const item = newBody[itemIndex]
      const updatedFeatures = [...item.features]
      updatedFeatures[featureIndex] = {
        ...updatedFeatures[featureIndex],
        feature_configuration: value,
      }
      newBody[itemIndex] = {
        ...item,
        features: updatedFeatures,
      }
      return { ...prev, template_body: newBody }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.template_description.trim()) {
      alert('Please enter a template description')
      return
    }
    
    if (formData.template_body.some(item => !item.item_name.trim())) {
      alert('Please enter item names for all items')
      return
    }
    
    try {
      setSaving(true)
      setError(null)
      await templatesAPI.update(id, formData)
      navigate('/templates')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update template')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="container">Loading...</div>
  }

  if (!template) {
    return <div className="container">Template not found</div>
  }

  return (
    <div className="create-template">
      <div className="page-header">
        <h1>Edit Template: {template.template_id}</h1>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/templates')}
        >
          Cancel
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="template-form">
        <div className="card">
          <h2>Template Information</h2>
          <div className="form-group">
            <label>Template Description *</label>
            <input
              type="text"
              name="template_description"
              value={formData.template_description}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Template Items</h2>
            <button type="button" className="btn btn-primary" onClick={addItem}>
              + Add Item
            </button>
          </div>

          {formData.template_body.map((item, itemIndex) => (
            <div key={itemIndex} className="template-item-section">
              <div className="item-header">
                <h3>Item #{itemIndex + 1}</h3>
                {formData.template_body.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(itemIndex)}
                  >
                    Remove Item
                  </button>
                )}
              </div>

              <div className="form-group">
                <label>Item Name *</label>
                <input
                  type="text"
                  value={item.item_name}
                  onChange={(e) => handleItemChange(itemIndex, 'item_name', e.target.value)}
                  required
                />
              </div>

              <div className="item-features">
                <div className="features-header">
                  <h4>Features</h4>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openFeatureSearch(itemIndex)}
                  >
                    + Add Feature
                  </button>
                </div>

                {item.features.length > 0 ? (
                  <div className="features-table-container">
                    <table className="features-table">
                      <thead>
                        <tr>
                          <th style={{ width: '40px' }}></th>
                          <th>Feature Name</th>
                          <th>Specification</th>
                          <th style={{ width: '100px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {item.features.map((feature, featureIndex) => (
                          <tr
                            key={featureIndex}
                            className={`feature-row ${draggedFeatureIndex === featureIndex && draggedItemIndex === itemIndex ? 'dragging' : ''}`}
                            draggable
                            onDragStart={() => handleDragStart(itemIndex, featureIndex)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => {
                              e.preventDefault()
                              handleDrop(itemIndex, featureIndex)
                            }}
                            onDragEnd={handleDragEnd}
                          >
                            <td className="drag-handle-cell">
                              <div className="drag-handle" title="Drag to reorder">
                                <svg width="12" height="16" viewBox="0 0 12 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <circle cx="2" cy="4" r="1.5" fill="currentColor"/>
                                  <circle cx="2" cy="8" r="1.5" fill="currentColor"/>
                                  <circle cx="2" cy="12" r="1.5" fill="currentColor"/>
                                  <circle cx="6" cy="4" r="1.5" fill="currentColor"/>
                                  <circle cx="6" cy="8" r="1.5" fill="currentColor"/>
                                  <circle cx="6" cy="12" r="1.5" fill="currentColor"/>
                                </svg>
                              </div>
                            </td>
                            <td className="feature-name-cell">
                              <span className="feature-name">{feature.feature_name}</span>
                            </td>
                            <td className="feature-spec-cell">
                              <textarea
                                value={feature.feature_configuration}
                                onChange={(e) =>
                                  handleFeatureConfigurationChange(itemIndex, featureIndex, e.target.value)
                                }
                                rows={2}
                                placeholder={`Enter specification for ${feature.feature_name}`}
                                className="feature-spec-input"
                              />
                            </td>
                            <td className="feature-actions-cell">
                              <button
                                type="button"
                                className="btn btn-danger btn-sm remove-feature-btn"
                                onClick={() => removeFeatureFromItem(itemIndex, featureIndex)}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="no-features">
                    <p>No features added. Click "Add Feature" to search and add features.</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Update Template'}
          </button>
        </div>
      </form>

      {showFeatureSearch && (
        <div className="modal-overlay" onClick={() => setShowFeatureSearch(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Search and Add Feature</h2>
              <button
                className="modal-close"
                onClick={() => setShowFeatureSearch(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Search features..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                  autoFocus
                />
              </div>
              <div className="features-results">
                {features.length === 0 ? (
                  <div className="no-results">
                    <p>No features found. <a href="/features">Create a feature first</a></p>
                  </div>
                ) : (
                  features.map((feature) => (
                    <div
                      key={feature.id}
                      className="feature-result-item"
                      onClick={(e) => addFeatureToItem(feature, e)}
                      onMouseDown={(e) => e.preventDefault()} // Prevent double-click issues
                    >
                      <div className="feature-result-name">{feature.feature_name}</div>
                      <div className="feature-result-config">{feature.feature_configuration}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EditTemplate

