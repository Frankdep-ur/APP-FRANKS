import type { AttendanceRecord, AttendanceStatus } from '@/domain/types';
import { mockServer } from '@/services/mock-server/server';
import { sessionStore } from '@/store/session';

import { authenticatedUserId, request } from './client';

export const attendanceService = {
  /** Registro interno de presença / no-show (sem punição no MVP). */
  record(eventId: string, subjectId: string, status: AttendanceStatus): Promise<AttendanceRecord> {
    const allowBeforeStart = sessionStore.getState().demo.allowEarlyAttendance;
    return request(() =>
      mockServer.recordAttendance(authenticatedUserId(), { eventId, subjectId, status }, { allowBeforeStart }),
    );
  },
};
