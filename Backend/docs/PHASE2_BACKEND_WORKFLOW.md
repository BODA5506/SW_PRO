# Phase 2 Backend Feature Workflow

The repository rubric requires a dedicated feature branch and Pull Request for each feature. Do not merge unfinished work directly into `main`.

## Feature branch 1: showroom management

```bash
git switch main
git pull origin main
git switch -c feature/showroom-management
```

Implement and test:
- Admin customer review and role promotion.
- Showroom create/read/update.
- Showroom car listing create/read/update/delete.
- Ownership checks for every write operation.

Suggested meaningful commits:
- `feat(auth): add database-backed role authorization`
- `feat(admin): add showroom owner approval endpoint`
- `feat(showrooms): add showroom management endpoints`
- `feat(listings): add showroom car listing management`

Push the branch and open a PR. Merge only after review and tests pass.

## Feature branch 2: car recommendation

After the first PR is merged:

```bash
git switch main
git pull origin main
git switch -c feature/car-recommendation
```

Implement and test:
- Read the current user's saved questionnaire answers.
- Map question categories to car attributes.
- Calculate weighted match scores.
- Sort and return ranked cars with showroom listings.
- Verify category/value mapping against the actual question seed data.

Suggested meaningful commits:
- `feat(recommendations): add weighted scoring service`
- `feat(recommendations): add authenticated recommendation endpoint`
- `test(recommendations): cover matching and ranking cases`

Push the branch and open a second PR.

## Collaboration rule

This ZIP is an integrated working copy for local review. To satisfy the feature-first rubric, split the work into the two branches above instead of uploading the entire package as one bulk commit. Every team member must make their own meaningful commits and PRs.
