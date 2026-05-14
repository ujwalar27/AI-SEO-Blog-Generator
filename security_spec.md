# Security Specification

## 1. Data Invariants
- A `User` profile must belong to the authenticated user and match their UID.
- A `Blog` article must have a `userId` matching the authenticated user who created it.
- `createdAt` and `updatedAt` for any document must be set to `request.time` during creation/modification.

## 2. Dirty Dozen Payloads (Rejection Targets)
1. Creating a user profile for a different UID.
2. Creating a user profile without a `subscriptionTier`.
3. Updating a user profile's `uid` or `email`.
4. Creating a blog post for a different `userId`.
5. Creating a blog post without a `title` or `content`.
6. Injecting a 1MB string into a blog `title`.
7. Updating a blog article they don't own.
8. Changing a blog `userId` after creation.
9. Deleting another user's blog article.
10. Reading another user's `draft` blog article.
11. Setting `createdAt` to a past or future date manually (not `request.time`).
12. Updating `createdAt` field on a blog after creation.

## 3. Red Team Evaluation
- Identity Spoofing: Blocked by `request.auth.uid` checks.
- Resource Poisoning: Blocked by `.size()` constraints on all strings and lists.
- State Shortcutting: Blocked by `affectedKeys()` during updates.
