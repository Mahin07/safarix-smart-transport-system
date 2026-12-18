import React from 'react'
import { CAlert, CBadge, CCard, CCardBody, CCol, CRow } from '@coreui/react'
import SectionTitle from '../components/safarix/SectionTitle'
import { useSafarix } from '../context/SafarixContext'
import { pageTitles, statusColor } from '../data/safarixConfig'

const SIGNAL = {
  LIVE: { label: 'Live', color: 'success' },
  DELAYED_SIGNAL: { label: 'Signal delayed', color: 'warning' },
  OFFLINE: { label: 'Offline', color: 'secondary' },
  UNAVAILABLE: { label: 'No location yet', color: 'secondary' },
}

const LiveTracking = () => {
  const { liveTracking: buses, liveTrackingStatus } = useSafarix()
  const reporting = buses.filter((bus) => bus.latitude != null && ['LIVE', 'DELAYED_SIGNAL'].includes(bus.signal)).length

  return (
    <>
      <SectionTitle
        title={pageTitles['live-tracking']}
        subtitle="Buses on running trips and the last location their conductor reported. Refreshes every 15 seconds."
      />
      {liveTrackingStatus === 'loading' && <CAlert color="info">Loading live buses…</CAlert>}
      {liveTrackingStatus === 'error' && <CAlert color="danger">Could not load live buses. Check the API connection.</CAlert>}
      {liveTrackingStatus === 'loaded' && buses.length === 0 && (
        <CAlert color="secondary">No trips are running right now. Buses appear here once a conductor starts a trip.</CAlert>
      )}
      <CRow className="g-3">
        <CCol md={4} xl={3}>
          <CCard className="tracking-summary">
            <CCardBody>
              <small>RUNNING TRIPS</small>
              <div>
                {buses.length} <span>buses</span>
              </div>
              <small>{reporting} reporting a recent location</small>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={8} xl={9}>
          <CRow className="g-3">
            {buses.map((bus) => {
              const signal = SIGNAL[bus.signal] || SIGNAL.UNAVAILABLE
              return (
                <CCol xl={6} key={`${bus.number}-${bus.departureTime}`}>
                  <CCard className="tracking-card">
                    <CCardBody>
                      <div className="d-flex justify-content-between">
                        <strong>🚌 Bus {bus.number}</strong>
                        <CBadge color={statusColor(bus.status)}>{bus.status}</CBadge>
                      </div>
                      <div className="small text-body-secondary mt-1">
                        {bus.name} · {bus.routeLabel || bus.route}
                      </div>
                      <div className="tracking-facts mt-2">
                        <span>
                          📡 <CBadge color={signal.color}>{signal.label}</CBadge>
                        </span>
                        <span>🕒 {bus.departureTime}–{bus.arrivalTime}</span>
                        <span>💨 {bus.speed != null ? `${bus.speed} km/h` : '—'}</span>
                        <span>💺 {bus.crowd || '—'}</span>
                      </div>
                      {bus.latitude != null ? (
                        <div className="mt-2 small">
                          📍{' '}
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${bus.latitude}&mlon=${bus.longitude}#map=15/${bus.latitude}/${bus.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {Number(bus.latitude).toFixed(5)}, {Number(bus.longitude).toFixed(5)}
                          </a>
                          <div className="text-body-secondary">Updated {new Date(bus.updated).toLocaleTimeString()}</div>
                        </div>
                      ) : (
                        <div className="mt-2 small text-body-secondary">The conductor has not shared a location yet.</div>
                      )}
                    </CCardBody>
                  </CCard>
                </CCol>
              )
            })}
          </CRow>
        </CCol>
      </CRow>
    </>
  )
}

export default LiveTracking
