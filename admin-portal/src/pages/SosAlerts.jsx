import React, { useEffect, useState } from 'react'
import { CAlert, CBadge, CButton, CCard, CCardBody, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import SectionTitle from '../components/safarix/SectionTitle'
import { getAdminSos, updateAdminSos } from '../utils/adminApi'

const COLOR = { OPEN: 'danger', ACKNOWLEDGED: 'warning', RESOLVED: 'success' }

const SosAlerts = () => {
  const [rows, setRows] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')

  const load = () => getAdminSos()
    .then((response) => { setRows(Array.isArray(response?.data) ? response.data : []); setState('loaded') })
    .catch(() => setState('error'))
  useEffect(() => { load() }, [])

  const change = async (row, status) => {
    setError('')
    try { await updateAdminSos(row._id, status); await load() } catch (err) { setError(err.message || 'Could not update the alert.') }
  }

  return (
    <>
      <SectionTitle title="🆘 SOS Alerts" subtitle="Emergency alerts sent by passengers with their booking and location." />
      {state === 'loading' && <CAlert color="info">Loading SOS alerts…</CAlert>}
      {state === 'error' && <CAlert color="danger">Could not load SOS alerts. Refresh or check the API connection.</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      {state === 'loaded' && rows.length === 0 && <CAlert color="secondary">No SOS alerts.</CAlert>}
      {rows.length > 0 && (
        <CCard><CCardBody className="table-responsive">
          <CTable hover align="middle">
            <CTableHead><CTableRow>
              <CTableHeaderCell>Time</CTableHeaderCell><CTableHeaderCell>Passenger</CTableHeaderCell><CTableHeaderCell>Bus / PNR</CTableHeaderCell>
              <CTableHeaderCell>Location</CTableHeaderCell><CTableHeaderCell>Message</CTableHeaderCell><CTableHeaderCell>Status</CTableHeaderCell><CTableHeaderCell>Actions</CTableHeaderCell>
            </CTableRow></CTableHead>
            <CTableBody>
              {rows.map((row) => (
                <CTableRow key={row._id}>
                  <CTableDataCell>{new Date(row.createdAt).toLocaleString()}</CTableDataCell>
                  <CTableDataCell>{row.userId?.email || '—'}<br /><small>{row.userId?.mobile || ''}</small></CTableDataCell>
                  <CTableDataCell>{row.busId?.busNumber || '—'}<br /><small>{row.bookingId?.pnr || ''}</small></CTableDataCell>
                  <CTableDataCell>{row.latitude != null && row.longitude != null
                    ? <a href={`https://www.openstreetmap.org/?mlat=${row.latitude}&mlon=${row.longitude}#map=16/${row.latitude}/${row.longitude}`} target="_blank" rel="noreferrer">{row.latitude.toFixed(4)}, {row.longitude.toFixed(4)}</a>
                    : 'Not shared'}</CTableDataCell>
                  <CTableDataCell>{row.message || '—'}</CTableDataCell>
                  <CTableDataCell><CBadge color={COLOR[row.status]}>{row.status}</CBadge></CTableDataCell>
                  <CTableDataCell className="d-flex gap-2">
                    {row.status === 'OPEN' && <CButton size="sm" color="warning" onClick={() => change(row, 'ACKNOWLEDGED')}>Acknowledge</CButton>}
                    {row.status !== 'RESOLVED' && <CButton size="sm" color="success" onClick={() => change(row, 'RESOLVED')}>Resolve</CButton>}
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </CCardBody></CCard>
      )}
    </>
  )
}
export default SosAlerts
