import { useState, useEffect } from 'react'
import './DocumentForm.css'

function DocumentForm({ initialData, onSubmit, loading }) {
  // Sample user data (replace with actual user data when auth is implemented)
  const getDefaultContactInfo = () => ({
    contact_name: 'John Doe',
    contact_email: 'john.doe@example.com',
    contact_extension: '', // Optional
    contact_mobile: '+1-555-0123',
  })

  const [formData, setFormData] = useState({
    eprf_number: '',
    requested_for: '',
    ...getDefaultContactInfo(),
    preferred_brands_note: '',
    additional_notes: '',
    items: [{ 
      item_number: 1, 
      item_description: '', 
      specifications: [{ feature: '', specification: '' }], 
      quantity: '1' // Default quantity to 1
    }],
  })
  
  // Debug: Log formData changes
  useEffect(() => {
    console.log('FormData updated:', formData)
    console.log('Items:', formData.items.map((item, idx) => ({
      index: idx,
      item_number: item.item_number,
      item_description: item.item_description,
      has_description: item.item_description !== undefined && item.item_description !== null
    })))
  }, [formData.items])

  useEffect(() => {
    if (initialData) {
      const items = initialData.items.map((item, index) => ({
        item_number: item.item_number || index + 1,
        item_description: item.item_description || '',
        quantity: item.quantity || '1', // Default to 1 if not provided
        specifications: item.specifications || [{ feature: '', specification: '' }],
      }))

      setFormData({
        eprf_number: initialData.eprf_number || '',
        requested_for: initialData.requested_for || '',
        contact_name: initialData.contact_name || getDefaultContactInfo().contact_name,
        contact_email: initialData.contact_email || getDefaultContactInfo().contact_email,
        contact_extension: initialData.contact_extension || getDefaultContactInfo().contact_extension,
        contact_mobile: initialData.contact_mobile || getDefaultContactInfo().contact_mobile,
        preferred_brands_note: initialData.preferred_brands_note || '',
        additional_notes: initialData.additional_notes || '',
        items: items.length > 0 ? items : [{ item_number: 1, item_description: '', specifications: [{ feature: '', specification: '' }], quantity: '1' }],
      })
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (itemIndex, field, value) => {
    setFormData((prev) => {
      const newItems = [...prev.items]
      const updatedItem = { ...newItems[itemIndex], [field]: value }
      newItems[itemIndex] = updatedItem
      
      // Debug: Log when item_description changes
      if (field === 'item_description') {
        console.log(`Item ${itemIndex} description changed to:`, value)
        console.log('Updated item:', updatedItem)
      }
      
      return { ...prev, items: newItems }
    })
  }

  const handleSpecificationChange = (itemIndex, specIndex, field, value) => {
    setFormData((prev) => {
      const newItems = [...prev.items]
      const newSpecs = [...newItems[itemIndex].specifications]
      newSpecs[specIndex] = { ...newSpecs[specIndex], [field]: value }
      newItems[itemIndex] = { ...newItems[itemIndex], specifications: newSpecs }
      return { ...prev, items: newItems }
    })
  }

  const addItem = () => {
    setFormData((prev) => {
      const newItem = {
        item_number: prev.items.length + 1,
        item_description: '',
        specifications: [{ feature: '', specification: '' }],
        quantity: '1', // Default quantity to 1
      }
      console.log('Adding new item:', newItem)
      return {
        ...prev,
        items: [...prev.items, newItem],
      }
    })
  }

  const removeItem = (itemIndex) => {
    if (formData.items.length > 1) {
      setFormData((prev) => ({
        ...prev,
        items: prev.items.filter((_, index) => index !== itemIndex),
      }))
    }
  }

  const addSpecification = (itemIndex) => {
    setFormData((prev) => {
      const newItems = [...prev.items]
      newItems[itemIndex].specifications.push({ feature: '', specification: '' })
      return { ...prev, items: newItems }
    })
  }

  const removeSpecification = (itemIndex, specIndex) => {
    setFormData((prev) => {
      const newItems = [...prev.items]
      if (newItems[itemIndex].specifications.length > 1) {
        newItems[itemIndex].specifications = newItems[itemIndex].specifications.filter(
          (_, index) => index !== specIndex
        )
      }
      return { ...prev, items: newItems }
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate that each item has at least one specification
    const hasInvalidItems = formData.items.some(item => 
      !item.quantity || item.specifications.length === 0 || 
      item.specifications.every(spec => !spec.feature && !spec.specification)
    )
    
    if (hasInvalidItems) {
      alert('Please ensure each item has a quantity and at least one specification with both Feature and Specification filled.')
      return
    }
    
    const submitData = {
      ...formData,
      items: formData.items.map((item, idx) => {
        // Preserve item_description - get the actual value from state
        const itemDesc = item.item_description !== undefined && item.item_description !== null
          ? String(item.item_description).trim()
          : ''
        
        // Debug: Log each item being submitted
        console.log(`Submitting item ${idx}:`, {
          item_number: item.item_number,
          item_description: itemDesc,
          item_description_raw: item.item_description,
          quantity: item.quantity,
          specifications_count: item.specifications?.length || 0
        })
        
        return {
          item_number: item.item_number,
          item_description: itemDesc,
          quantity: item.quantity,
          specifications: item.specifications
            .filter((spec) => spec.feature && spec.specification)
            .map(spec => ({
              feature: spec.feature.trim(),
              specification: spec.specification.trim()
            })),
        }
      }),
    }

    // Debug: Log final submit data
    console.log('Final submit data:', JSON.stringify(submitData, null, 2))

    onSubmit(submitData)
  }

  return (
    <form onSubmit={handleSubmit} className="document-form">
      {/* Document Information */}
      <div className="card">
        <h2>Document Information</h2>
        <div className="form-row">
          <div className="form-group">
            <label>ITS Number</label>
            <input
              type="text"
              value={initialData?.document_number || 'Auto-generated on save'}
              readOnly
              disabled
              className="read-only-input"
              title="ITS Number is automatically generated and cannot be edited"
            />
          </div>
          <div className="form-group">
            <label>EPRF Number *</label>
            <input
              type="text"
              name="eprf_number"
              value={formData.eprf_number}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Requested For *</label>
            <input
              type="text"
              name="requested_for"
              value={formData.requested_for}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="card">
        <h2>Contact Information</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Contact Name *</label>
            <input
              type="text"
              name="contact_name"
              value={formData.contact_name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Contact Email *</label>
            <input
              type="email"
              name="contact_email"
              value={formData.contact_email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Extension</label>
            <input
              type="text"
              name="contact_extension"
              value={formData.contact_extension}
              onChange={handleChange}
              placeholder="Optional"
            />
          </div>
          <div className="form-group">
            <label>Mobile *</label>
            <input
              type="text"
              name="contact_mobile"
              value={formData.contact_mobile}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card">
        <div className="card-header">
          <h2>Item Specifications</h2>
          <button type="button" className="btn btn-primary" onClick={addItem}>
            Add Item
          </button>
        </div>

        {formData.items.map((item, itemIndex) => (
          <div key={itemIndex} className="item-section">
            <div className="item-header">
              <h3>Item #{item.item_number}</h3>
              {formData.items.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeItem(itemIndex)}
                >
                  Remove Item
                </button>
              )}
            </div>

            <div className="item-basic-info">
              <div className="form-group">
                <label>Item Description</label>
                <input
                  type="text"
                  value={item.item_description ?? ''}
                  onChange={(e) => {
                    const value = e.target.value
                    console.log(`Item ${itemIndex} description input changed:`, value)
                    handleItemChange(itemIndex, 'item_description', value)
                  }}
                  onBlur={(e) => {
                    console.log(`Item ${itemIndex} description on blur:`, e.target.value, 'Current state:', item.item_description)
                  }}
                  placeholder="e.g., Monitor, Laptop, Printer, etc."
                  className="item-description-input"
                />
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="text"
                  value={item.quantity || '1'}
                  onChange={(e) => handleItemChange(itemIndex, 'quantity', e.target.value)}
                  placeholder="e.g., 1"
                  required
                  className="quantity-input"
                />
              </div>
            </div>

            <div className="specifications">
              <div className="spec-header">
                <h4>Specifications (Add multiple Feature/Specification pairs)</h4>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => addSpecification(itemIndex)}
                >
                  + Add Specification Line
                </button>
              </div>

              {item.specifications.length === 0 ? (
                <div className="no-specs-message">
                  <p>No specifications added yet. Click "Add Specification Line" to add Feature/Specification pairs.</p>
                </div>
              ) : (
                item.specifications.map((spec, specIndex) => (
                  <div key={specIndex} className="spec-row">
                    <div className="spec-row-number">{specIndex + 1}</div>
                    <div className="form-group">
                      <label>Feature *</label>
                      <input
                        type="text"
                        value={spec.feature}
                        onChange={(e) =>
                          handleSpecificationChange(itemIndex, specIndex, 'feature', e.target.value)
                        }
                        placeholder="e.g., Item Type, Brand, Screen Size, Resolution"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Specification *</label>
                      <input
                        type="text"
                        value={spec.specification}
                        onChange={(e) =>
                          handleSpecificationChange(
                            itemIndex,
                            specIndex,
                            'specification',
                            e.target.value
                          )
                        }
                        placeholder="e.g., Monitor, Dell HP LG, 24&quot;, FHD 60Hz"
                        required
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm remove-spec"
                      onClick={() => removeSpecification(itemIndex, specIndex)}
                      title="Remove this specification line"
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Additional Information */}
      <div className="card">
        <h2>Additional Information</h2>
        <div className="form-group">
          <label>Additional Notes</label>
          <textarea
            name="additional_notes"
            value={formData.additional_notes}
            onChange={handleChange}
            placeholder="Any additional information or requirements..."
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Document'}
        </button>
      </div>
    </form>
  )
}

export default DocumentForm

