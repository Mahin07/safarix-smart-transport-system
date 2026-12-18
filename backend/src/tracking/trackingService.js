export const LOCATION_STALE_AFTER_MS = 2 * 60 * 1000;

const idOf = (value) => String(value?._id ?? value?.id ?? value ?? '');

export class TrackingError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function validateCoordinates(latitude, longitude) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number'
    || !Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new TrackingError(400, 'INVALID_COORDINATES');
  }
  return { latitude, longitude };
}

export function getLocationFreshness(location, now = new Date(), staleAfterMs = LOCATION_STALE_AFTER_MS) {
  if (!location?.timestamp) return 'UNAVAILABLE';
  const timestamp = new Date(location.timestamp).getTime();
  if (!Number.isFinite(timestamp)) return 'UNAVAILABLE';
  const age = now.getTime() - timestamp;
  if (age < -30_000 || age > staleAfterMs) return 'STALE';
  return 'CURRENT';
}

export function createTrackingService({
  resolveAssignedSchedule,
  resolveActiveSession,
  saveLocation,
  listRunningSchedules,
  findLatestLocation,
  clock = () => new Date(),
  staleAfterMs = LOCATION_STALE_AFTER_MS,
}) {
  return {
    async updateLocation({ conductor, scheduleId, latitude, longitude }) {
      const coordinates = validateCoordinates(latitude, longitude);
      const schedule = await resolveAssignedSchedule({ conductor, scheduleId });
      if (!schedule) throw new TrackingError(404, 'ASSIGNED_TRIP_NOT_FOUND');
      if (idOf(schedule._id) !== idOf(scheduleId) || schedule.status !== 'RUNNING' || !schedule.busId) {
        throw new TrackingError(409, 'ACTIVE_ASSIGNED_TRIP_REQUIRED');
      }
      const session = await resolveActiveSession({ conductor, schedule });
      if (!session
        || idOf(session.scheduleId) !== idOf(schedule._id)
        || idOf(session.busId) !== idOf(schedule.busId)
        || idOf(session.conductorId) !== idOf(conductor._id)) {
        throw new TrackingError(409, 'ACTIVE_TRACKING_SESSION_REQUIRED');
      }
      const saved = await saveLocation({
        busId: idOf(schedule.busId),
        scheduleId: idOf(schedule._id),
        trackingSessionId: idOf(session._id),
        ...coordinates,
        timestamp: clock(),
      });
      return {
        busId: idOf(schedule.busId),
        scheduleId: idOf(schedule._id),
        latitude: saved.latitude,
        longitude: saved.longitude,
        timestamp: saved.timestamp,
        locationStatus: 'CURRENT',
      };
    },

    async listLocalBusLocations() {
      const now = clock();
      const schedules = await listRunningSchedules();
      const snapshots = await Promise.all(schedules
        .filter((schedule) => schedule.status === 'RUNNING' && schedule.busId?.busCategory === 'LOCAL')
        .map(async (schedule) => {
          const location = await findLatestLocation(schedule);
          const isAssociated = location
            && idOf(location.scheduleId) === idOf(schedule._id)
            && idOf(location.busId) === idOf(schedule.busId._id);
          return {
            scheduleId: idOf(schedule._id),
            busId: idOf(schedule.busId._id),
            busNumber: schedule.busId.busNumber,
            routeName: schedule.routeId?.routeName || '',
            routeFrom: schedule.routeId?.source || '',
            routeTo: schedule.routeId?.destination || '',
            locationStatus: isAssociated ? getLocationFreshness(location, now, staleAfterMs) : 'UNAVAILABLE',
            location: isAssociated ? {
              latitude: location.latitude,
              longitude: location.longitude,
              timestamp: location.timestamp,
            } : null,
          };
        }));
      return snapshots;
    },
  };
}
