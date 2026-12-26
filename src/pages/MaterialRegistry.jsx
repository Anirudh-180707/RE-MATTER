import { useMemo, useState } from 'react'
import {
  Boxes,
  Plus,
  Search,
  Trash2,
  X,
  Pencil,
  Eye,
  PackageCheck,
  Package,
  Layers3,
  CircleDollarSign,
  MapPin,
  CalendarDays,
  Filter,
  RotateCcw,
} from 'lucide-react'
import useAppStore from '../store/appStore'
import './MaterialRegistry.css'

const categories = ['Metal', 'Concrete', 'Timber', 'Plastic', 'Glass', 'Other']
const units = ['tonnes', 'kg', 'units', 'cubic metres', 'square metres']
const conditions = ['Reusable', 'Good', 'Needs Processing', 'Damaged']
const statuses = ['Available', 'Reserved', 'Used']

const emptyForm = {
  name: '',
  category: 'Metal',
  quantity: '',
  unit: 'tonnes',
  condition: 'Reusable',
  location: '',
  availabilityDate: '',
  estimatedValue: '',
  source: '',
  status: 'Available',
}

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })

const formatCurrency = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  })

const getReadiness = (material) => {
  if (material.status !== 'Available') return 'Not available'
  if (material.condition === 'Damaged') return 'Not ready'
  if (material.condition === 'Needs Processing') return 'Processing needed'
  return 'Exchange ready'
}

function MaterialRegistry() {
  const materials = useAppStore((state) => state.materials)
  const addMaterial = useAppStore((state) => state.addMaterial)
  const updateMaterial = useAppStore((state) => state.updateMaterial)
  const deleteMaterial = useAppStore((state) => state.deleteMaterial)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [conditionFilter, setConditionFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedMaterial, setSelectedMaterial] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const safeMaterials = Array.isArray(materials) ? materials : []

  const summary = useMemo(() => ({
    total: safeMaterials.length,
    available: safeMaterials.filter((item) => item.status === 'Available').length,
    reserved: safeMaterials.filter((item) => item.status === 'Reserved').length,
    used: safeMaterials.filter((item) => item.status === 'Used').length,
    ready: safeMaterials.filter((item) => getReadiness(item) === 'Exchange ready').length,
    value: safeMaterials.reduce((sum, item) => sum + (Number(item.estimatedValue) || 0), 0),
  }), [safeMaterials])

  const filteredMaterials = useMemo(() => {
    const query = search.trim().toLowerCase()

    return safeMaterials.filter((material) => {
      const searchable = [
        material.name,
        material.id,
        material.location,
        material.category,
        material.source,
        material.condition,
        material.status,
      ].filter(Boolean).join(' ').toLowerCase()

      return (
        (!query || searchable.includes(query)) &&
        (categoryFilter === 'All' || material.category === categoryFilter) &&
        (conditionFilter === 'All' || material.condition === conditionFilter) &&
        (statusFilter === 'All' || (material.status || 'Available') === statusFilter)
      )
    })
  }, [safeMaterials, search, categoryFilter, conditionFilter, statusFilter])

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setShowForm(true)
    setSelectedMaterial(null)
  }

  function openEditForm(material) {
    if (material?.canEdit !== true) {
      setSelectedMaterial(material)
      return
    }
    setEditingId(material.id)
    setForm({
      name: material.name || '',
      category: material.category || 'Other',
      quantity: String(material.quantity ?? ''),
      unit: material.unit || 'units',
      condition: material.condition || 'Good',
      location: material.location || '',
      availabilityDate: material.availabilityDate || '',
      estimatedValue: String(material.estimatedValue ?? 0),
      source: material.source || '',
      status: material.status || 'Available',
    })
    setError('')
    setShowForm(true)
    setSelectedMaterial(null)
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (editingId) {
      const materialBeingEdited = safeMaterials.find(
        (material) => material.id === editingId,
      )

      if (!materialBeingEdited || materialBeingEdited.canEdit !== true) {
        setError('You do not have permission to edit this material.')
        return
      }
    }

    const quantity = Number(form.quantity)
    const estimatedValue = Number(form.estimatedValue)

    if (!form.name.trim() || !form.location.trim()) {
      setError('Material name and location are required.')
      return
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError('Enter a valid quantity greater than zero.')
      return
    }

    if (!Number.isFinite(estimatedValue) || estimatedValue < 0) {
      setError('Enter a valid estimated value of zero or more.')
      return
    }

    const materialData = {
      name: form.name.trim(),
      category: form.category,
      quantity,
      unit: form.unit,
      condition: form.condition,
      location: form.location.trim(),
      availabilityDate: form.availabilityDate,
      estimatedValue,
      source: form.source.trim() || 'User Registered',
      status: form.status,
    }

    if (editingId) {
      updateMaterial(editingId, materialData)
    } else {
      addMaterial(materialData)
    }

    closeForm()
  }

  function handleDelete(material) {
    if (material?.canEdit !== true) {
      setSelectedMaterial(material)
      return
    }

    const confirmed = window.confirm(
      `Delete ${material.name} (${material.id})? This action cannot be undone.`,
    )

    if (confirmed) {
      deleteMaterial(material.id)
      if (selectedMaterial?.id === material.id) setSelectedMaterial(null)
    }
  }

  function resetFilters() {
    setSearch('')
    setCategoryFilter('All')
    setConditionFilter('All')
    setStatusFilter('All')
  }

  return (
    <div className="page-content registry-page">
      <section className="intro-row registry-intro">
        <div>
          <p className="eyebrow">RESOURCE INTELLIGENCE / INVENTORY</p>
          <h1>Material <span>registry.</span></h1>
          <p className="intro-description">
            Catalogue, monitor and manage reusable construction resources
            across projects and locations.
          </p>
        </div>

        <button className="primary-action" type="button" onClick={openAddForm}>
          <Plus size={17} /> ADD MATERIAL
        </button>
      </section>

      <section className="registry-summary">
        <div className="registry-summary-card">
          <div className="registry-card-top">
            <span className="eyebrow">TOTAL RECORDS</span>
            <Boxes size={18} />
          </div>
          <strong>{String(summary.total).padStart(2, '0')}</strong>
          <span>Registered materials</span>
        </div>

        <div className="registry-summary-card">
          <div className="registry-card-top">
            <span className="eyebrow">AVAILABLE</span>
            <PackageCheck size={18} />
          </div>
          <strong>{String(summary.available).padStart(2, '0')}</strong>
          <span>Available inventory records</span>
        </div>

        <div className="registry-summary-card">
          <div className="registry-card-top">
            <span className="eyebrow">EXCHANGE READY</span>
            <Layers3 size={18} />
          </div>
          <strong>{String(summary.ready).padStart(2, '0')}</strong>
          <span>Available and reusable / good</span>
        </div>

        <div className="registry-summary-card">
          <div className="registry-card-top">
            <span className="eyebrow">ESTIMATED VALUE</span>
            <CircleDollarSign size={18} />
          </div>
          <strong className="registry-value">{formatCurrency(summary.value)}</strong>
          <span>Combined registered value</span>
        </div>
      </section>

      <section className="registry-status-strip">
        <div>
          <span className="registry-status-label">INVENTORY STATUS</span>
          <strong>{summary.available} Available</strong>
        </div>
        <div className="registry-status-divider" />
        <div>
          <strong>{summary.reserved} Reserved</strong>
        </div>
        <div className="registry-status-divider" />
        <div>
          <strong>{summary.used} Used</strong>
        </div>
      </section>

      {showForm && (
        <section className="material-form-panel" id="material-editor">
          <div className="registry-panel-heading">
            <div>
              <p className="eyebrow">{editingId ? 'UPDATE RESOURCE / ENTRY' : 'NEW RESOURCE / ENTRY'}</p>
              <h2>{editingId ? 'Edit material' : 'Register a material'}</h2>
            </div>
            <button className="registry-icon-button" type="button" onClick={closeForm} aria-label="Close form">
              <X size={18} />
            </button>
          </div>

          <form className="material-form" onSubmit={handleSubmit}>
            <label>
              Material name *
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Reclaimed steel beams" required />
            </label>

            <label>
              Category *
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>

            <label>
              Quantity *
              <input name="quantity" type="number" min="0.01" step="any" value={form.quantity} onChange={handleChange} placeholder="e.g. 5" required />
            </label>

            <label>
              Unit *
              <select name="unit" value={form.unit} onChange={handleChange}>
                {units.map((unit) => <option key={unit}>{unit}</option>)}
              </select>
            </label>

            <label>
              Condition *
              <select name="condition" value={form.condition} onChange={handleChange}>
                {conditions.map((condition) => <option key={condition}>{condition}</option>)}
              </select>
            </label>

            <label>
              Availability status *
              <select name="status" value={form.status} onChange={handleChange}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>

            <label>
              Location *
              <input name="location" value={form.location} onChange={handleChange} placeholder="City, State" required />
            </label>

            <label>
              Availability date
              <input name="availabilityDate" type="date" value={form.availabilityDate} onChange={handleChange} />
            </label>

            <label>
              Estimated value (INR) *
              <input name="estimatedValue" type="number" min="0" step="any" value={form.estimatedValue} onChange={handleChange} placeholder="e.g. 25000" required />
            </label>

            <label>
              Source / project
              <input name="source" value={form.source} onChange={handleChange} placeholder="e.g. Project Alpha" />
            </label>

            {error && <p className="registry-form-error" role="alert">{error}</p>}

            <div className="registry-form-actions">
              <button className="secondary-action" type="button" onClick={closeForm}>CANCEL</button>
              <button className="primary-action" type="submit">
                {editingId ? <Pencil size={16} /> : <Plus size={16} />}
                {editingId ? 'SAVE CHANGES' : 'SAVE MATERIAL'}
              </button>
            </div>
          </form>
        </section>
      )}

      {selectedMaterial && (
        <section className="material-detail-panel">
          <div className="registry-panel-heading">
            <div>
              <p className="eyebrow">RESOURCE PROFILE / {selectedMaterial.id}</p>
              <h2>{selectedMaterial.name}</h2>
            </div>
            <button className="registry-icon-button" type="button" onClick={() => setSelectedMaterial(null)} aria-label="Close details">
              <X size={18} />
            </button>
          </div>

          <div className="material-detail-grid">
            <div><span>CATEGORY</span><strong>{selectedMaterial.category}</strong></div>
            <div><span>QUANTITY</span><strong>{formatNumber(selectedMaterial.quantity)} {selectedMaterial.unit}</strong></div>
            <div><span>CONDITION</span><strong>{selectedMaterial.condition || 'Not specified'}</strong></div>
            <div><span>AVAILABILITY</span><strong>{selectedMaterial.status || 'Available'}</strong></div>
            <div><span>ESTIMATED VALUE</span><strong>{formatCurrency(selectedMaterial.estimatedValue)}</strong></div>
            <div><span>READINESS</span><strong>{getReadiness(selectedMaterial)}</strong></div>
            <div><span>LOCATION</span><strong><MapPin size={14} /> {selectedMaterial.location}</strong></div>
            <div><span>AVAILABILITY DATE</span><strong><CalendarDays size={14} /> {selectedMaterial.availabilityDate || 'Not specified'}</strong></div>
            <div className="detail-wide"><span>SOURCE / PROJECT</span><strong>{selectedMaterial.source || 'Not specified'}</strong></div>
          </div>

          {selectedMaterial.canEdit === true && (
          <div className="registry-detail-actions">
            <button className="secondary-action" type="button" onClick={() => openEditForm(selectedMaterial)}>
              <Pencil size={15} /> EDIT MATERIAL
            </button>
            <button className="delete-action-button" type="button" onClick={() => handleDelete(selectedMaterial)}>
              <Trash2 size={15} /> DELETE
            </button>
          </div>
          )}
        </section>
      )}

      <section className="registry-section">
        <div className="registry-panel-heading">
          <div>
            <p className="eyebrow">MATERIAL DATABASE</p>
            <h2>Registered resources</h2>
          </div>
          <span className="record-count">{filteredMaterials.length} / {safeMaterials.length} RESULTS</span>
        </div>

        <div className="registry-toolbar">
          <div className="registry-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, ID, location, source..."
              aria-label="Search materials"
            />
          </div>

          <div className="registry-filter-group">
            <label>
              <Filter size={14} />
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">
                <option value="All">All categories</option>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>

            <label>
              <select value={conditionFilter} onChange={(event) => setConditionFilter(event.target.value)} aria-label="Filter by condition">
                <option value="All">All conditions</option>
                {conditions.map((condition) => <option key={condition}>{condition}</option>)}
              </select>
            </label>

            <label>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by availability">
                <option value="All">All statuses</option>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>

            {(search || categoryFilter !== 'All' || conditionFilter !== 'All' || statusFilter !== 'All') && (
              <button className="registry-reset" type="button" onClick={resetFilters} title="Clear filters" aria-label="Clear filters">
                <RotateCcw size={15} />
              </button>
            )}
          </div>
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="registry-empty-state">
            <Boxes size={30} />
            <h3>No matching materials</h3>
            <p>Try changing your filters or register a new material.</p>
            {safeMaterials.length > 0 && <button className="secondary-action" type="button" onClick={resetFilters}>CLEAR FILTERS</button>}
          </div>
        ) : (
          <div className="registry-table-wrap">
            <div className="registry-table">
              <div className="registry-table-header">
                <span>MATERIAL</span>
                <span>CATEGORY</span>
                <span>QUANTITY</span>
                <span>LOCATION</span>
                <span>CONDITION</span>
                <span>STATUS</span>
                <span>ACTIONS</span>
              </div>

              {filteredMaterials.map((material) => (
                <div className="registry-table-row" key={material.id}>
                  <div className="registry-material-name">
                    <span className="registry-material-icon"><Boxes size={17} /></span>
                    <div>
                      <strong>{material.name}</strong>
                      <small>{material.id}</small>
                    </div>
                  </div>
                  <span className="registry-category">{material.category}</span>
                  <span>{formatNumber(material.quantity)} {material.unit}</span>
                  <span className="registry-location">{material.location}</span>
                  <span className="registry-condition">{material.condition || 'Not specified'}</span>
                  <span><span className={`registry-status-pill status-${(material.status || 'Available').toLowerCase().replace(/\s+/g, '-')}`}>{material.status || 'Available'}</span></span>
                  <div className="registry-row-actions">
                    <button type="button" onClick={() => setSelectedMaterial(material)} aria-label={`View ${material.name}`} title="View details"><Eye size={15} /></button>
                    {material.canEdit === true && (
                      <>
                        <button type="button" onClick={() => openEditForm(material)} aria-label={`Edit ${material.name}`} title="Edit material"><Pencil size={15} /></button>
                        <button type="button" className="danger" onClick={() => handleDelete(material)} aria-label={`Delete ${material.name}`} title="Delete material"><Trash2 size={15} /></button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="registry-footer">
          <span><Package size={14} /> Authenticated marketplace / backend sync</span>
          <span>EXCHANGE READY = AVAILABLE + REUSABLE / GOOD CONDITION</span>
        </div>
      </section>

      <footer className="app-footer">
        <span>RE:MATTER / MATERIAL INTELLIGENCE</span>
        <span>NOTHING WASTED. EVERYTHING REVALUED.</span>
      </footer>
    </div>
  )
}

export default MaterialRegistry
