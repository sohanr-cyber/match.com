# API performance review

The API inventory contains 42 JavaScript files, including static data, empty legacy entry points and application handlers. The main cross-cutting bottleneck was request cleanup closing MongoDB connections in production. The shared connection now reuses a bounded pool, shares an in-flight connection attempt, and allows retry after failure.

Focused changes:

- Public recent and filtered member lists return only card fields. Recent results use the existing active/creation-date index and a short public cache.
- Profile section queries overlap permission queries; permission results still control name/contact redaction.
- Missing indexes were added for creation-date sorting and accepted-proposal lookup. Existing equivalent indexes are retained.
- Recent/saved-profile API failures return a response instead of leaving requests open.

Authentication, reset/SMS, proposal mutations, photo access and private dashboards retain their authorization checks. No shared cache was introduced for personalized responses. Payment-provider latency and a realistic production load test remain outside the measured changes.

Local development measurements (three sequential calls per endpoint, first call potentially includes compilation):

| Endpoint | Response before | Response after | Warm call durations before | Warm call durations after |
| --- | ---: | ---: | --- | --- |
| Recent profiles | 3,543 bytes | 1,405 bytes | 94, 87 ms | 108, 103 ms |
| Filtered profiles | 6,373 bytes | 2,827 bytes | 100, 88 ms | 131, 110 ms |

The payload reduction is established. These small development samples do not demonstrate a latency improvement; production concurrency and cold-start behavior need measurement after deployment.

Verification: pool concurrency/reuse/failure-recovery tests, photo authorization regression tests, actual profile reads for anonymous/owner/admin sessions, lint and a production build.
