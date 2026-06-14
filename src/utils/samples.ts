export const LINEAR_SAMPLE = `* a1b2c3d (HEAD -> main) feat: add user authentication
* e4f5a6b feat: implement dashboard
* c7d8e9f feat: add navigation component
* b0c1d2e chore: update dependencies
* f3a4b5c fix: resolve build warnings
* d6e7f8a init: initial project setup`;

export const BRANCH_MERGE_SAMPLE = `* a1b2c3d (HEAD -> main) Merge branch 'feature/auth'
|\\
| * e4f5a6b (feature/auth) feat: add OAuth2 support
| * c7d8e9f feat: create login page
* | b0c1d2e fix: resolve API timeout issue
* | f3a4b5c feat: add error handling middleware
|/
* d6e7f8a init: initial project setup`;

export const COMPLEX_SAMPLE = `* a1b2c3d (HEAD -> main) Release v2.0
|\\
| * e4f5a6b (release/v2) chore: bump version to 2.0
| * c7d8e9f fix: critical security patch
| |\\
| | * b0c1d2e (hotfix/auth) fix: token refresh logic
| |/
| * f3a4b5c feat: add user profile settings
* | d6e7f8a feat: implement notification system
| |\\
| | * a9b0c1d (feature/notifications) feat: push notification support
| | * e2f3a4b feat: email notification template
| |/
* | c5d6e7f feat: add search functionality
|/
* b8c9d0e feat: implement REST API
* f1a2b3c init: initial project setup`;

export const SAMPLES = [
  {
    name: "线性历史",
    color: "#3fb950",
    data: LINEAR_SAMPLE,
  },
  {
    name: "分支合并",
    color: "#58a6ff",
    data: BRANCH_MERGE_SAMPLE,
  },
  {
    name: "复杂多分支",
    color: "#bc8cff",
    data: COMPLEX_SAMPLE,
  },
];
