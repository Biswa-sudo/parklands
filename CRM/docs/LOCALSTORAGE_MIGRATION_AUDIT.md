# LocalStorage to MySQL Migration Audit

## Audit scope

This is a read-only audit of browser storage usage in the React application. No application code or browser data was changed.

The search covered `src/**` plus workspace-wide TypeScript/JavaScript file patterns and found no indirect persistence libraries such as Zustand, Redux persistence, IndexedDB, or `sessionStorage`.

## Confirmed browser storage occurrences

| File | Function/component | Key or mechanism | Data structure | Category | Purpose | Current backend/API | MySQL destination | Migration action |
|---|---|---|---|---|---|---|---|---|
| `src/data/crmStorage.ts` | `parseStorageValue`, `persistStorageValue` | Generic wrapper | Typed JSON values | F | Storage read/write helper | None | Depends on caller | Replace business-data wrappers with API client calls; do not clear storage automatically |
| `src/data/crmStorage.ts` | `loadLeads`, `saveLeads` | `solarcrm.leads` | `Lead[]` | A | Lead collection and demo lead fallback | `GET/POST/PATCH/DELETE /api/leads` and restore route exist partially | `leads` | Export first; map browser IDs; normalize phone/enum values; import once; stop local persistence |
| `src/data/crmStorage.ts` | `loadCallRecords`, `saveCallRecords` | `solarcrm.call-records` | `CallRecord[]` | A | Call history | `GET/POST /api/call-logs` exist; update/delete missing | `call_logs`, optionally `follow_ups` | Export and map lead IDs/user IDs; add update/delete API if needed |
| `src/data/crmStorage.ts` | `loadFollowUps`, `saveFollowUps` | `solarcrm.follow-ups` | `FollowUpRecord[]` | A | Follow-up tasks/reminders | `GET/PATCH /api/follow-ups` exists; create/reschedule lifecycle incomplete | `follow_ups` | Export; map lead/call IDs; add create/status lifecycle APIs; stop local persistence |
| `src/App.tsx` | `loadTeamMembers` | `solarcrm-team-members` | `string[]` | A | Free-text CRM team roster | No team API currently | `team_members`; optionally `users` | Export names; deduplicate; link matching approved users only; add team CRUD APIs |
| `src/App.tsx` | Team state persistence effect | `solarcrm-team-members` | `string[]` | A | Persists team add/remove operations | No team API currently | `team_members` | Replace state effect with server fetch/mutations |
| `src/App.tsx` | Theme initialization/effect | `solarcrm-theme` | `"light"` or `"dark"` | C | UI theme preference | No API required | No business table required | May remain in localStorage |
| `src/App.tsx` | Leads/calls/follow-up state initialization | Three keys above | In-memory arrays loaded from browser storage | A | Main CRM business state | Existing core APIs partially cover entities | `leads`, `call_logs`, `follow_ups` | Replace initial state and mutation handlers with async API state |

## Additional non-storage occurrences found

| File | Mechanism | Purpose | Category | Action |
|---|---|---|---|---|
| `src/components/LogCallModal.tsx` | `JSON.stringify(form)` comparisons | Detect unsaved form changes | D | Retain; it is not browser persistence |
| `src/App.tsx` | `JSON.stringify(mergedMembers)` comparison | Detect team-array merge changes | D | Temporary in-memory comparison; API migration later |
| `src/data/authApi.ts` | `JSON.stringify(...)` for HTTP request bodies | API serialization | D | Retain; not browser storage |
| `src/data/adminApi.ts` | `JSON.stringify(...)` for approval requests | API serialization | D | Retain; not browser storage |

## Lead data structure

`solarcrm.leads` stores `Lead[]`:

- `id`: browser-generated numeric ID.
- `name`
- `phone`
- `email`
- `company`
- `source`
- `assignedTo`: display name, not always a user ID.
- `status`
- `lastContact`: may contain display text such as `Today` or `Yesterday`.
- `initials`: derived UI field.
- `dateAdded`: ISO date or display data.
- `notes`
- `lastContactedBy`: derived call information.
- `contactHistory[]`: duplicate call-history data.
- `isDeleted`: soft archive flag.

Correspondence:

- `leads.id`: new server ID, not browser ID.
- `leads.name`, `phone`, `email`, `company`, `source`, `status`, `notes`, `assigned_to`, `date_added`, `last_contact_at`, `archived_at`.
- `initials`, `contactHistory`, and `lastContactedBy` should be derived from server records, not duplicated if possible.

## Call-record structure

`solarcrm.call-records` stores `CallRecord[]`:

- Browser `id`
- `leadId`
- `customerName`
- `phoneNumber`
- `telecallerName`
- `callOutcome`
- `callDate`
- `callTime`
- `discussionNotes`
- `followUpDate`
- `followUpTime`
- `followUpNotes`
- `reminder`
- `createdAt`

Correspondence:

- `call_logs.lead_id`, `call_logs.user_id`, `call_logs.call_outcome`, `call_logs.call_notes`, `call_logs.call_datetime`, `call_logs.created_at`.
- Optional follow-up fields map to `follow_ups`, linked through a migration-generated relationship if safely derivable.
- `customerName` and `phoneNumber` are denormalized UI projections and must be verified against `leads`.

## Follow-up structure

`solarcrm.follow-ups` stores `FollowUpRecord[]`:

- Browser `id`
- `leadId`
- `customerName`
- `phoneNumber`
- `followUpDate`
- `followUpTime`
- `followUpNotes`
- `reminder`
- `status`
- `createdAt`

Correspondence:

- `follow_ups.lead_id`
- `follow_ups.assigned_to`
- `follow_ups.created_by`
- `follow_ups.due_at`
- `follow_ups.status`
- `follow_ups.notes`
- `follow_ups.reminder`
- `follow_ups.created_at`
- Optional `follow_ups.call_log_id`

## Team structure

`solarcrm-team-members` stores a `string[]` roster.

Risks:

- Names are not identities and may not correspond to authenticated users.
- The special `Conditions` value is a default/fallback name, not necessarily a real account.
- Lead `assignedTo` fields can contain stale names not present in `users` or `team_members`.
- Duplicate, casing, and whitespace variants require normalization.

Migration requirement:

1. Unique team names become `team_members` rows.
2. Matching approved `users.name` values can link `team_members.user_id`.
3. Unmatched names remain name-only until an owner maps or creates accounts.
4. Do not infer passwords or privileges from team names.

## Demo/mock data audit

`src/data/leads.ts` contains `defaultLeadsData`, a hardcoded array of ten sample leads.

Classification:

- F: demo/mock seed data used as fallback when localStorage is empty.
- A: it becomes business data only after it is loaded and persisted by `crmStorage`.

Required action:

- Remove automatic fallback into CRM state after API integration.
- Do not migrate sample records merely because they are in source code.
- Keep them only if the user explicitly approves treating them as real seed data.

## Existing database compatibility

The existing SQL and backend include:

- `users`
- `team_members`
- `leads`
- `call_logs`
- `follow_ups`
- `audit_logs`
- `login_attempts`

Additional approval migration fields and admin APIs are pending deployment and migration verification:

- `users.approval_status`
- `users.rejection_reason`
- `users.approved_by`
- `users.approved_at`
- `users.rejected_by`
- `users.rejected_at`

## Missing or incomplete APIs

Existing APIs do cover:

- Authentication and current user
- Lead CRUD/archive/restore
- Call-log list/create
- Follow-up list/update
- Dashboard summary
- Report summary
- Admin user statistics/list/approve/reject after migration

Missing for complete MySQL migration:

- Team-member CRUD API
- Call-log update/delete API
- Dedicated follow-up create, reschedule, complete, and cancel API lifecycle
- Pagination and server-side lead/call/follow-up filtering
- A bulk lead assignment API or a validated assigned-user-ID API
- Lead contact-history persistence API or normalized derivation
- Report date/user/status detail endpoints
- LocalStorage export/import API or CLI workflow
- Migration idempotency and duplicate-detection records

## Migration data-loss and consistency risks

- Browser IDs are not safe database IDs.
- Browser data can differ between devices or users.
- There is no server ownership or audit trail for existing localStorage changes.
- `lastContact` may be relative display text rather than a valid date.
- `contactHistory` can duplicate call logs.
- `isDeleted` requires a migration decision for archive timestamp and actor.
- Phone numbers are not consistently normalized.
- A lead phone duplicate is possible across browser states.
- Assignment names may not map to user records.
- Follow-up display states `Due Today` and `Overdue` are derived values and must not become database statuses.
- Clearing browser storage is destructive and must never be automatic.

## Required export mechanism

The eventual migration script must:

1. Read exactly:
   - `solarcrm.leads`
   - `solarcrm.call-records`
   - `solarcrm.follow-ups`
   - `solarcrm-team-members`
   - `solarcrm-theme`
2. Preserve original JSON without clearing it.
3. Generate a downloadable JSON backup.
4. Produce old-ID to new-ID crosswalks.
5. Migrate leads before calls and follow-ups.
6. Report imported, skipped, duplicate, failed, and final database counts.
7. Require explicit verification before removing business keys.
8. Leave `solarcrm-theme` untouched as a preference key.

## Migration status

Audit completed. No code or localStorage data was changed.

Recommended next phase:

- Implement a read-only/export migration utility.
- Then implement centralized API services.
- Then replace one module at a time, beginning with leads.
- After each module, verify database counts and browser backup integrity.
