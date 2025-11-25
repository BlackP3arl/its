import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { templatesAPI, featuresAPI } from '../services/api'
import './CreateTemplate.css'

function CreateTemplate() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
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
    loadFeatures()
  }, [searchTerm])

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
      setLoading(true)
      setError(null)
      await templatesAPI.create(formData)
      navigate('/templates')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create template')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-template">
      <div className="page-header">
        <h1>Create New Template</h1>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/templates')}
        >
          Cancel
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="template-form">
        {/* Template Description */}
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
              placeholder="e.g., Laptop Procurement Template, Monitor Template"
            />
          </div>
        </div>

        {/* Template Items */}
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
                  placeholder="e.g., Laptop, Monitor, Printer"
                />
              </div>

              {/* Features for this item */}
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
                  <div className="features-grid">
                    {item.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="feature-config-card">
                        <div className="feature-config-header">
                          <div className="feature-config-title">
                            <span>{feature.feature_name}</span>
                            <p>Customize this specification for the template</p>
                          </div>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm remove-feature-btn"
                            onClick={() => removeFeatureFromItem(itemIndex, featureIndex)}
                          >
                            Remove
                          </button>
                        </div>
                        <div className="form-group">
                          <label>Specification</label>
                          <textarea
                            value={feature.feature_configuration}
                            onChange={(e) =>
                              handleFeatureConfigurationChange(itemIndex, featureIndex, e.target.value)
                            }
                            rows={2}
                            placeholder={`Enter specification for ${feature.feature_name}`}
                          />
                        </div>
                      </div>
                    ))}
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
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Template'}
          </button>
        </div>
      </form>

      {/* Feature Search Modal */}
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
                    <p>No features found. <Link to="/features">Create a feature first</Link></p>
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

export default CreateTemplate

