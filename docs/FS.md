/docs
├── README.md                          # Entry point: project overview, tech stack, quick links
├── 01-getting-started/
│   ├── prerequisites.md
│   ├── local-setup.md
│   ├── environment-variables.md
│   └── first-run.md
├── 02-architecture/
│   ├── system-overview.md             # End-to-end data flow (mobile ↔ AI ↔ backend)
│   ├── mobile-architecture.md         # MVVM/Clean, state management, offline strategy
│   ├── ai-architecture.md             # Model routing, caching, fallback, sync/async patterns
│   └── diagrams/                      # Mermaid, Draw.io, or PNG architecture maps
├── 03-mobile-development/
│   ├── platform-setup/
│   │   ├── ios.md
│   │   ├── android.md
│   │   └── cross-platform.md
│   ├── build-process.md
│   ├── performance-optimization.md
│   ├── ui-ux-patterns.md
│   └── app-store-guidelines.md        # Apple/Google policies for AI features
├── 04-ai-integration/
│   ├── model-selection.md             # Cloud vs on-device, latency/cost tradeoffs
│   ├── prompt-engineering/
│   │   ├── templates/
│   │   ├── versioning.md
│   │   └── safety-guardrails.md
│   ├── on-device-ai.md                # Core ML, TFLite, MLX, etc.
│   ├── cloud-ai-api.md                # OpenAI, Anthropic, custom endpoints
│   ├── fallback-strategies.md         # Degraded modes, offline caching, retry logic
│   └── evaluation-metrics.md          # Latency, accuracy, token cost, user feedback loops
├── 05-api-backend/
│   ├── authentication.md
│   ├── endpoints/
│   ├── rate-limiting.md
│   ├── streaming-sse.md
│   └── error-handling.md
├── 06-deployment/
│   ├── mobile/
│   │   ├── ci-cd.md
│   │   ├── beta-distribution.md
│   │   └── store-submission.md
│   ├── ai-backend/
│   │   ├── infrastructure.md
│   │   ├── model-deployment.md
│   │   └── scaling-strategies.md
│   └── environment-matrix.md
├── 07-testing-qa/
│   ├── mobile-testing.md
│   ├── ai-testing.md                  # Prompt regression, hallucination checks, eval suites
│   ├── integration-testing.md
│   └── test-data/
├── 08-security-compliance/
│   ├── data-privacy.md                # PII handling, anonymization, retention
│   ├── ai-safety.md                   # Content filtering, prompt injection prevention
│   ├── gdpr-ccpa.md
│   ├── audit-logs.md
│   └── third-party-vendor-assessments.md
├── 09-monitoring-observability/
│   ├── mobile-crash-reports.md
│   ├── ai-usage-analytics.md
│   ├── latency-tracking.md
│   ├── cost-monitoring.md
│   └── alerting-runbooks.md
├── 10-troubleshooting/
│   ├── common-issues.md
│   ├── debug-checklists.md
│   └── support-escalation.md
├── decisions/                         # Architecture Decision Records (ADRs)
│   └── 0001-use-cloud-ai-fallback.md
├── guides/
│   ├── onboarding.md
│   ├── contributing.md
│   ├── release-process.md
│   └── best-practices/
│       ├── ai-prompt-management.md
│       └── mobile-ai-perf-tips.md
├── assets/                            # Logos, screenshots, templates, sample payloads
├── templates/
│   ├── pr-template.md
│   ├── issue-template.md
│   └── adr-template.md
├── llms.txt                          # AI agent entry point (Mintlify pattern) [[11]]
├── ai-readiness/
│   ├── chunking-strategy.md          # How content is split for RAG
│   ├── semantic-metadata.md          # YAML frontmatter standards
│   └── retrieval-testing.md          # Validate AI answer quality
├── prompts/                          # Versioned prompt templates (critical for AI apps)
│   ├── v1/
│   ├── v2/
│   └── registry.md
└── eval/     