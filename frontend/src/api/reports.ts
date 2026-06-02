/**
 * Reports API — CRUD, attachments, notes
 */

import client from './client';
import type { Report, InvestigationNote, PaginatedResponse } from '../types';

export const reportsAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Report>>('/reports/', { params }),

  get: (id: number) =>
    client.get<Report>(`/reports/${id}/`),

  create: (data: {
    title: string;
    description: string;
    phishing_type: string;
    suspicious_url?: string;
    sender_email?: string;
  }) => client.post<Report>('/reports/', data),

  update: (id: number, data: Partial<Report>) =>
    client.patch<Report>(`/reports/${id}/`, data),

  uploadAttachment: (reportId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return client.post(`/reports/${reportId}/attachments/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getNotes: (reportId: number) =>
    client.get<PaginatedResponse<InvestigationNote>>(`/reports/${reportId}/notes/`),

  addNote: (reportId: number, content: string) =>
    client.post<InvestigationNote>(`/reports/${reportId}/notes/`, { content }),
};
