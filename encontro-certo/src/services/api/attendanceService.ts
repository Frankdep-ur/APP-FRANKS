import type { AttendanceRecord, AttendanceStatus } from '@/domain/types';
import { sessionStore } from '@/store/session';

import { call } from './client';

export const attendanceService = {
  /** Registro interno de presença / no-show (sem punição no MVP). */
  record(eventId: string, subjectId: string, status: AttendanceStatus): Promise<AttendanceRecord> {
    const allowBeforeStart = sessionStore.getState().demo.allowEarlyAttendance;
    return call('recordAttendance', { eventId, subjectId, status, allowBeforeStart });
  },
};
