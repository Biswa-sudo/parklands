import { describe, expect, it } from 'vitest'

import { applyLogCallToLead, getSortedCallRecords } from '../data/crmStorage'
import { getDefaultTelecallerName, sanitizeTeamMembers } from './LogCallModal'

describe('LogCallModal defaults', () => {
  it('does not auto-select any telecaller from the team list', () => {
    expect(getDefaultTelecallerName(['Alice', 'Bob'], null)).toBe('')
  })

  it('removes placeholder values from the team member list', () => {
    expect(sanitizeTeamMembers(['Conditions', 'Alice', 'Alice', '  Bob  '])).toEqual(['Alice', 'Bob'])
  })
})

describe('call logging state updates', () => {
  it('sorts call logs from newest to oldest', () => {
    const records = [
      { id: 1, leadId: 1, customerName: 'Old', phoneNumber: '111', telecallerName: 'Alice', callOutcome: 'Connected', callDate: '2024-01-05', callTime: '09:00', discussionNotes: 'Old call', reminder: false, createdAt: '2024-01-05T09:00:00Z' },
      { id: 2, leadId: 1, customerName: 'New', phoneNumber: '111', telecallerName: 'Bob', callOutcome: 'Connected', callDate: '2024-02-10', callTime: '15:45', discussionNotes: 'New call', reminder: false, createdAt: '2024-02-10T15:45:00Z' },
      { id: 3, leadId: 1, customerName: 'Middle', phoneNumber: '111', telecallerName: 'Charlie', callOutcome: 'Busy', callDate: '2024-01-20', callTime: '10:15', discussionNotes: 'Middle call', reminder: false, createdAt: '2024-01-20T10:15:00Z' },
    ] as any[]

    expect(getSortedCallRecords(records).map((record) => record.id)).toEqual([2, 3, 1])
  })

  it('refreshes lead details after a call is saved', () => {
    const lead = {
      id: 42,
      name: 'Jane Doe',
      phone: '+1 415-555-0101',
      email: 'jane@example.com',
      company: 'Solar Pros',
      source: 'Website' as const,
      assignedTo: 'Conditions',
      status: 'New Lead' as const,
      initials: 'JD',
      dateAdded: '2025-01-01',
      lastContact: '2025-01-01',
      notes: 'Warm lead',
      lastContactedBy: 'Unassigned',
      contactHistory: [],
      isDeleted: false,
    }

    const updated = applyLogCallToLead(lead, {
      leadId: 42,
      customerName: 'Jane Doe',
      phoneNumber: '+1 415-555-0101',
      telecallerName: 'Alice',
      callOutcome: 'Connected',
      callDate: '2025-01-10',
      callTime: '09:30',
      discussionNotes: 'Discussed rooftop pricing and next steps.',
      scheduleFollowUp: false,
      followUpDate: '',
      followUpTime: '',
      followUpNotes: '',
      reminder: false,
    })

    expect(updated.status).toBe('Contacted')
    expect(updated.lastContact).toBe('2025-01-10')
    expect(updated.lastContactedBy).toBe('Alice')
    expect(updated.assignedTo).toBe('Conditions')
    expect(updated.contactHistory).toHaveLength(1)
    expect(updated.contactHistory![0]).toMatchObject({
      telecallerName: 'Alice',
      callOutcome: 'Connected',
      discussionNotes: 'Discussed rooftop pricing and next steps.',
    })
  })
})
