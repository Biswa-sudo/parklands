# LocalStorage to MySQL Migration Mapping

## Scope

This document maps the existing browser data model to the proposed MySQL schema. It does not clear, overwrite, or migrate localStorage and does not modify the React frontend.

## Existing localStorage keys

| Key | Writer/reader | Stored value | MySQL destination |
|---|---|---|---|
| `solarcrm.leads` | `src/data/crmStorage.ts` | Lead array with browser IDs and derived UI fields | `leads` |
| `solarcrm.call-records` | `src/data/crmStorage.ts` | Call array including lead ID and optional follow-up details | `call_logs` plus `follow_ups` |
| `solarcrm.follow-ups` | `src/data/crmStorage.ts` | Follow-up array including lead ID, date/time, status and reminder | `follow_ups` |
| `solarcrm-team-members` | `src/App.tsx` | JSON array of employee display names | `team_members`; account-backed names also use `users` |
| `solarcrm-theme` | `src/App.tsx` | `light` or `dark` | No database table; browser preference |

## Lead mapping

| LocalStorage field | Transformation | MySQL table/column |
|---|---|---|
| `id` | Browser numeric ID is not guaranteed to be globally stable | Resolve to a new `leads.id` during migration |
| `name` | Trim; maximum 150 characters | `leads.name` |
| `phone` | Keep digits and allowed phone punctuation, or normalize to digits where safe | `leads.phone` |
| `email` | Lowercase/trim; empty becomes NULL | `leads.email` |
| `company` | Trim; empty becomes NULL | `leads.company` |
| `source` | Validate against enum; unknown values map to `Other` | `leads.source` |
| `status` | Validate against enum | `leads.status` |
| `assignedTo` | Match or create a `team_members.name`; if a matching user exists, set `users.id` | `team_members`; `leads.assigned_to` |
| `lastContact` | UI strings such as `Today` cannot be treated as dates; use actual call/follow-up date or NULL | `leads.last_contact_at` |
| `initials` | Derived display value | Not persisted; calculate in UI |
| `dateAdded` | Parse date; invalid becomes created timestamp/date | `leads.date_added` |
| `notes` | Trim; empty becomes NULL | `leads.notes` |
| `lastContactedBy` | Match team/user name | Derived from latest `call_logs.user_id` |
| `contactHistory[]` | Duplicate representation of call activity | Migrate to `call_logs`; do not also store in a lead table |
| `isDeleted` | `true` becomes archive timestamp | `leads.archived_at` and `leads.archived_by` |

## Call log mapping

| LocalStorage field | MySQL destination |
|---|---|
| `id` | New mapping; resolve browser ID to `call_logs.id` |
| `leadId` | Match migrated lead ID; `call_logs.lead_id` |
| `customerName` | Verified from migrated lead; do not duplicate as authoritative data |
| `phoneNumber` | Verified from migrated lead |
| `telecallerName` | Match a `users.name` or `team_members.name`; create a mapping before inserting call logs |
| `callOutcome` | `call_logs.call_outcome` |
| `callDate` + `callTime` | Parse into `call_logs.call_datetime` |
| `discussionNotes` | `call_logs.call_notes` |
| `followUpDate` + `followUpTime` | `follow_ups.due_at` |
| `followUpNotes` | `follow_ups.notes` |
| `reminder` | `follow_ups.reminder` |
| `createdAt` | `call_logs.created_at` |

## Follow-up mapping

| LocalStorage field | MySQL destination |
|---|---|
| `id` | New mapping; browser ID is not an authoritative server ID |
| `leadId` | Migrated lead ID |
| `customerName` | Derived through lead join |
| `phoneNumber` | Derived through lead join |
| `followUpDate` + `followUpTime` | `follow_ups.due_at` |
| `followUpNotes` | `follow_ups.notes` |
| `reminder` | `follow_ups.reminder` |
| `status` | Validate `Upcoming`, `Completed`, `Cancelled`; map display-only overdue/due-today states to `Upcoming` |
| `createdAt` | `follow_ups.created_at` |

## Team mapping

- Each unique name in `solarcrm-team-members` should first be inserted into `team_members`.
- If a name matches an existing or newly created `users.name`, link `team_members.user_id`.
- If no account exists, use `team_members` only and leave `user_id` NULL until account creation.
- The special `Conditions` placeholder should not be treated as a real CRM account unless the migration is explicitly approved.
- Arbitrary user-entered employee names cannot automatically receive passwords or login permissions.

## Relationship and transformation rules

1. Migrate users before leads, call logs, and follow-ups.
2. Migrate leads and retain an old-ID to new-ID crosswalk.
3. Migrate call logs using the lead crosswalk.
4. Migrate follow-ups using the lead crosswalk and, where possible, link to a call log through `call_log_id`.
5. Normalize phone numbers consistently before duplicate checks.
6. Phone duplicates prevent insertion; maintain a duplicate report and resolve manually.
7. Use database transaction and an explicit migration dry run before applying data.
8. Preserve original localStorage values as migration evidence until a later verified backup/retention decision.

## Data-loss and integrity risks

- Browser IDs may collide or differ across devices; they cannot be treated as MySQL primary keys.
- `lastContact` can contain display text rather than an ISO date.
- Different browsers/devices may contain conflicting copies of the same CRM entities.
- Contact history may be stale or incomplete and can duplicate call-log records.
- Team names are free text and may not correspond to authenticated accounts.
- The UI may have records deleted or archived; `isDeleted` is not a separate table entity.
- LocalStorage has no server-side audit trail, authorization, or referential integrity.
- CSV imports and exported files must not be used as automatic migration sources without review.

## Items not stored in MySQL

- `solarcrm-theme` remains a client preference.
- Dashboard values are calculated from persisted leads/call logs/follow-ups.
- Report outputs are generated views/exports, not stored tables.
- Notifications are currently cosmetic and are not backed by persisted notification data.
