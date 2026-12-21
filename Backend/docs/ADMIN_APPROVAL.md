# Admin approval for showroom owners

## Current behavior

- Public signup always creates `role = "customer"`.
- The public signup schema does not accept a `role` property.
- Only a logged-in user whose current database role is `admin` can call the admin role-management endpoints.
- The admin can list customers and promote one to `showroom_owner`.
- Showroom creation requires the `showroom_owner` role.

## First administrator

Promote the agreed first admin account once through the Neon SQL Editor:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

Replace the email with the account created for the project administrator. Never expose this SQL as a public API.

## Endpoints

- `GET /api/admin/users`
- `PATCH /api/admin/users/:id/role` with `{ "role": "showroom_owner" }`

## Schema limitation

The current ERD/schema has no owner application table and no request-status column. This version therefore supports an administrator manually reviewing customer accounts and approving a selected account. It does not yet store a pending request, rejection reason, or approval history. A fully self-service request/approval workflow requires a team-approved ERD/schema change.
