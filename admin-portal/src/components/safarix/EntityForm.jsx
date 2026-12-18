import React, { useState } from 'react'
import {
  CAlert,
  CButton,
  CCol,
  CFormInput,
  CFormSelect,
  CModalBody,
  CModalFooter,
  CRow,
} from '@coreui/react'
import { useSafarix } from '../../context/SafarixContext'

const EntityForm = ({ schema, record, onCancel, onSave, entity }) => {
  const { data } = useSafarix()
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(schema.map(([key]) => [key, record?.[key] ?? ''])),
  )
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const choices = (key) => entity === 'schedules' && ['driver', 'conductor'].includes(key)
    ? null
    :
    key === 'bus'
      ? (data.buses || []).map((bus) => bus.number || bus.busNumber || bus.registration)
      : key === 'route'
        ? (data.routes || []).map((route) => route.name)
        : key === 'driver'
          ? (data.staff || [])
              .filter((person) => person.role === 'Driver' && person.status === 'Active')
              .map((person) => person.name)
          : key === 'conductor'
            ? (data.staff || [])
                .filter((person) => person.role === 'Conductor' && person.status === 'Active')
                .map((person) => person.name)
            : key === 'schedule'
              ? (data.schedules || []).map((item) => item.route + ' · ' + item.departure)
              : key === 'booking'
                ? (data.bookings || []).map((item) => item.number)
                : null

  return (
    <>
      <CModalBody>
        <CRow className="g-3">
          {schema.map(([key, label, type, options], index) => {
            const required = schema[index][4] ?? index < 2
            const apiField = ({ name: 'fullName', phone: 'mobile', bus: 'assignedBusId' })[key] || key
            const values = options || choices(key)
            return (
              <CCol md={schema.length > 6 ? 6 : 12} key={key}>
                <label className="form-label">
                  {label}
                  {index < 2 && <span className="text-danger"> *</span>}
                </label>
                {type === 'select' || values ? (
                  <CFormSelect
                    value={draft[key]}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                    invalid={!!fieldErrors[apiField] || (!!error && required && !String(draft[key] ?? '').trim())}
                  >
                    <option value="">Select {label.toLowerCase()}</option>
                    {values?.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </CFormSelect>
                ) : (
                  <CFormInput
                    type={type || 'text'}
                    value={draft[key]}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                    invalid={!!fieldErrors[apiField] || (!!error && required && !String(draft[key] ?? '').trim())}
                  />
                )}
              </CCol>
            )
          })}
        </CRow>
        {error && (
          <CAlert color="danger" className="mt-3 mb-0">
            {error}
          </CAlert>
        )}
      </CModalBody>
      <CModalFooter>
        <CButton color="light" className="border" onClick={onCancel}>
          Cancel
        </CButton>
        <CButton
          color="primary"
          disabled={saving}
          onClick={async () => {
            const missingRequired = schema.some(([key], index) =>
              (schema[index][4] ?? index < 2) && !String(draft[key] ?? '').trim(),
            )
            if (missingRequired) {
              setError('Complete the required fields before saving.')
              return
            }
            setSaving(true)
            setError('')
            setFieldErrors({})
            try {
              await onSave(draft)
            } catch (saveError) {
              const errors = { ...(saveError.errors || {}) }
              if (saveError.field && !errors[saveError.field]) errors[saveError.field] = saveError.message
              setFieldErrors(errors)
              setError(Object.values(errors).join(' ') || saveError.message || 'Could not save this record.')
            } finally {
              setSaving(false)
            }
          }}
        >
          {saving ? 'Saving…' : `${record ? 'Update' : 'Save'} record`}
        </CButton>
      </CModalFooter>
    </>
  )
}

export default EntityForm
