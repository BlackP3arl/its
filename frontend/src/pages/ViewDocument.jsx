import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { documentsAPI } from '../services/api'
import './ViewDocument.css'

function ViewDocument() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [itsDocument, setItsDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadDocument()
  }, [id])

  const loadDocument = async () => {
    try {
      setLoading(true)
      const response = await documentsAPI.getById(id)
      setItsDocument(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load document')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    try {
      const response = await documentsAPI.downloadPDF(id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${itsDocument.document_number}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Failed to download PDF')
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="view-document">
        <div className="container">Loading...</div>
      </div>
    )
  }

  if (error || !itsDocument) {
    return (
      <div className="view-document">
        <div className="container">
          <div className="error-message">{error || 'Document not found'}</div>
          <Link to="/" className="btn btn-secondary">Back to Dashboard</Link>
        </div>
      </div>
    )
  }

  // Build table rows for all items - grouped by item
  const buildTableRows = () => {
    const rows = []
    
    itsDocument.items.forEach((item, itemIndex) => {
      const itemNumber = item.item_number || itemIndex + 1
      const quantity = item.quantity || ''
      // Check for item_description - handle both snake_case and camelCase
      const itemDescription = item.item_description || item.itemDescription || ''
      const specifications = item.specifications || []
      
      // Check if description exists and is not empty
      const itemDescStr = itemDescription ? String(itemDescription).trim() : ''
      const hasDescription = itemDescStr !== '' && itemDescStr !== 'null' && itemDescStr !== 'undefined'
      
      // First row for each item: Item Number, merged Feature+Specification showing Item Description, QTY
      rows.push({
        itemNumber: itemNumber.toString().padStart(2, '0'),
        itemDescription: hasDescription ? itemDescStr : '', // Item description for merged column
        quantity: quantity,
        isFirstRow: true
      })
      
      // Add all specifications for this item (without repeating item number or quantity)
      if (specifications && specifications.length > 0) {
        specifications.forEach((spec) => {
          // Only add if both feature and specification exist
          if (spec && spec.feature && spec.specification) {
            rows.push({
              itemNumber: '', // Empty for subsequent rows of same item
              feature: spec.feature,
              specification: spec.specification,
              quantity: '', // Empty for specification rows
              isFirstRow: false
            })
          }
        })
      }
    })
    
    return rows
  }

  const tableRows = buildTableRows()

  return (
    <div className="view-document">
      {/* Action buttons at top */}
      <div className="document-actions">
        <button
          className="btn btn-success"
          onClick={handleDownloadPDF}
        >
          Download PDF
        </button>
        <button
          className="btn btn-primary"
          onClick={() => navigate(`/edit/${id}`)}
        >
          Edit
        </button>
        <Link to="/" className="btn btn-secondary">
          Back to List
        </Link>
      </div>

      {/* Document View - PDF Style */}
      <div className="document-pdf-view">
        {/* Company Header */}
        <div className="company-header">
          <h1>Maldives Transport and Contracting Company Plc</h1>
        </div>

        {/* Document Title */}
        <div className="document-title">
          <h2>Item Technical Specification</h2>
        </div>

        {/* Document Information */}
        <div className="document-info">
          <div className="doc-info-row">
            <span className="doc-info-label">NO:</span>
            <span className="doc-info-value">{itsDocument.document_number}</span>
          </div>
          <div className="doc-info-row">
            <span className="doc-info-label">EPRF:</span>
            <span className="doc-info-value">{itsDocument.eprf_number}</span>
          </div>
          <div className="doc-info-row">
            <span className="doc-info-label">For:</span>
            <span className="doc-info-value">{itsDocument.requested_for}</span>
          </div>
        </div>

        {/* Introductory Text */}
        <div className="intro-text">
          Please provide us with quotations for the items that meet the specification provided below:
        </div>

        {/* Item Specification Table */}
        <div className="spec-table-container">
          <div className="spec-table-title">Item Specification</div>
          <table className="spec-table">
            <thead>
              <tr>
                <th className="col-number">#</th>
                <th className="col-feature">Feature</th>
                <th className="col-specification">Specification</th>
                <th className="col-qty">QTY</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, index) => (
                <tr key={index}>
                  <td className="col-number">{row.itemNumber}</td>
                  {row.isFirstRow ? (
                    <td className="col-item-description" colSpan="2">
                      {row.itemDescription}
                    </td>
                  ) : (
                    <>
                      <td className="col-feature">{row.feature}</td>
                      <td className="col-specification">{row.specification}</td>
                    </>
                  )}
                  <td className="col-qty">{row.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Additional Notes */}
        {(itsDocument.preferred_brands_note || itsDocument.additional_notes) && (
          <div className="additional-notes">
            {itsDocument.preferred_brands_note && (
              <p className="note-text">
                * {itsDocument.preferred_brands_note}
              </p>
            )}
            {itsDocument.additional_notes && (
              <p className="note-text">
                * {itsDocument.additional_notes}
              </p>
            )}
          </div>
        )}

        {/* Contact Information */}
        <div className="contact-info">
          For more information regarding this request please contact: {itsDocument.contact_name} | {itsDocument.contact_email} | Ext. {itsDocument.contact_extension} | mobile: {itsDocument.contact_mobile}
        </div>
      </div>
    </div>
  )
}

export default ViewDocument
