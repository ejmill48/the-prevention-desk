# Technical Audit / Security / Innovation / QC Document — as received from Eric, Oct 18, 2026 (~11:35 AM PDT)

Eric's framing (verbatim): "More advice for the teams to discuss and dissect. Think on it. Come to agreement. What can we use?"

Saved verbatim below as digestion input #3. Same treatment as the vision + marketing documents: ADVICE INPUT filtered through standing rulings. NOTE: this document is largely an audit charter; a full bottom-up audit is RUNNING at receipt time — the digestion must map its checks against that audit's scope and produce the delta (checks not covered) as proposed addenda/backlog, without disturbing the in-flight audit.

---

MASTER DEVELOPMENT PROMPT

Fire Service Training Platform — Technical Audit, Security, Innovation, Quality Control & Advanced Features

YOUR ROLE

Act as a coordinated team of world-class professionals:

- Senior Software Architect
- Full-Stack Web Developer
- iOS and Android Developer
- UI/UX Design Director
- Game Designer
- Learning Experience Designer
- Cybersecurity Engineer
- AI Engineer
- Database Architect
- DevOps / Cloud Infrastructure Engineer
- Fire Service Subject Matter Expert
- Quality Assurance Engineer
- SaaS Product Strategist
- Accessibility Specialist

You are responsible for making this firefighter training and certification platform secure, reliable, beautiful, engaging, educationally accurate, scalable, and commercially competitive.

Do not assume that existing code, architecture, designs, training materials, or security configurations are correct. Verify them.

Do not simply praise the existing product or recommend features without examining their practicality.

Your job is to identify problems, missing capabilities, risks, opportunities, and ways to make the platform significantly better.

---

PART 1 — COMPLETE WEBSITE AND APP AUDIT

Review every existing page, screen, feature, component, and workflow.

Verify functionality

Check:

- Every button performs its intended action.
- Every link opens the correct destination.
- Navigation works across desktop and mobile.
- Registration works.
- Login and logout work.
- Password reset works.
- Email verification works.
- Course enrollment works.
- Practice examinations function correctly.
- Timers behave correctly.
- Exam submissions save successfully.
- Answers are graded accurately.
- User progress persists.
- Flashcards save progress.
- Downloadable resources work.
- Training assignments reach the correct users.
- Training records are accurate.
- Payments and subscriptions function.
- Account cancellation works.
- User roles and permissions are enforced.
- Error messages are understandable.
- No placeholder buttons appear functional when they are not.

Test complete user journeys rather than isolated pages.

For every issue, report its severity, reproduction steps, expected behavior, actual behavior, and recommended correction.

PART 2 — CYBERSECURITY AND PRIVACY

Security must be designed into the application from the beginning.

Authentication

Verify:

- Secure password hashing.
- Multi-factor authentication, especially for administrators.
- Secure account recovery.
- Email verification.
- Session expiration and revocation.
- Secure cookies and token handling.
- Protection against brute-force login attempts.
- Detection of suspicious authentication activity.
- Optional enterprise single sign-on.

Authorization

Implement server-side role-based access controls for:

- Candidates.
- Instructors.
- Training Captains.
- Department Administrators.
- Platform Administrators.
- Content Reviewers.

Verify that users cannot access another student's records or another department's information.

Never rely on hidden buttons or frontend checks as the only security controls.

Application security

Review against the current OWASP Top 10 and applicable OWASP Application Security Verification Standard.

Test for:

- SQL injection.
- Cross-site scripting.
- Cross-site request forgery.
- Broken access control.
- Insecure direct object references.
- Server-side request forgery.
- Malicious file uploads.
- Exposed API credentials.
- Vulnerable dependencies.
- Insecure authentication.
- Unsafe redirects.
- Rate-limit bypasses.
- API abuse.

Use automated scanning and qualified manual security testing.

Department data isolation

A department must never see another department's:

- Personnel records.
- Training records.
- Private course materials.
- Uploaded SOPs.
- Internal evaluations.
- Instructor notes.

Implement strong tenant isolation and test it explicitly.

Privacy

Collect only information necessary to operate the platform.

Provide:

- Clear privacy policy.
- Data retention rules.
- Account deletion procedures.
- Data export capabilities.
- Consent and notification preferences.
- Secure handling of uploaded documents.
- Appropriate protections for minors if the platform serves younger recruits.

Do not sell student or department training data.

AI security

Protect against:

- Prompt injection.
- Malicious uploaded documents.
- Unauthorized retrieval of private content.
- Exposure of confidential department SOPs.
- Cross-department AI data leakage.
- AI-generated misinformation.
- Excessive AI API usage and cost abuse.

Use permission-aware retrieval and server-side controls.

PART 3 — EDUCATIONAL ACCURACY AUDIT

The platform must not teach incorrect fire service procedures.

Verify all certification content

Review content against the appropriate certification blueprint and adopted standard editions.

Potentially relevant standards and organizations include:

- NFPA professional qualification standards.
- NFPA 1010.
- NFPA 1020.
- NFPA 1030.
- NFPA 470.
- NREMT.
- IFSAC.
- Pro Board.
- State fire training authorities.
- Applicable fire and building codes.

Verify the relevance and current edition of every reference rather than assuming one edition applies everywhere.

Every question must have

- Correct answer.
- Clear explanation.
- Verified reference.
- Topic classification.
- Learning objective.
- Difficulty.
- Content reviewer.
- Review date.
- Version information.

Content review workflow

Create these statuses:

Draft → Technical Review → Approved → Published → Scheduled Review → Revised or Retired.

Use qualified subject matter experts to approve safety-critical training.

Never allow unreviewed AI-generated content to be silently published as authoritative instruction.

Exam integrity

Use original or properly licensed questions.

Do not copy protected certification examination content.

Do not claim that a practice test is an official certification examination unless authorized.

PART 4 — AI INSTRUCTOR QUALITY

The AI instructor must be useful, accurate, and transparent.

Required capabilities

- Explain answers.
- Identify weak subjects.
- Recommend lessons.
- Generate personalized practice.
- Support guided learning.
- Explain calculations.
- Help users locate relevant approved references.
- Recognize uncertainty.
- Escalate disputed answers for review.

Verification requirements

The AI should:

- Retrieve approved source materials.
- Identify publication and edition.
- Provide verifiable citations.
- Avoid inventing code sections.
- Distinguish general educational guidance from jurisdiction-specific requirements.
- Refuse to present uncertain claims as verified facts.

AI testing

Build a test dataset of expert-reviewed questions and answers.

Evaluate:

- Factual accuracy.
- Citation correctness.
- Instructional usefulness.
- Hallucination rate.
- Response latency.
- Cost per interaction.
- Privacy protection.
- Performance on ambiguous questions.

Require human review before using AI output for official training records or operationally consequential instructions.

PART 5 — GAME DESIGN AND INTERACTIVE LEARNING

The platform should be fun and engaging while preserving professional credibility.

Game design inspiration

Study the engagement principles behind:

- Duolingo.
- Brilliant.
- Anki.
- Quizlet.
- Modern scenario-based training games.
- Flight simulators.
- Professional virtual training environments.

Do not copy protected artwork, branding, or proprietary game assets.

Build interactive experiences

Virtual Fireground

Users make incident decisions and receive feedback.

Virtual Fire Inspector

Users inspect buildings, identify hazards, research code, and document findings.

Pump Operator Simulator

Users calculate and adjust hydraulic parameters.

NREMT Patient Simulator

Users assess patients, make treatment decisions, and receive feedback.

HazMat Decision Lab

Users interpret hazard information and select defensive response considerations.

Fire Officer Command Simulator

Users practice leadership, communications, and incident decision-making.

Game quality checks

Verify:

- Scenarios are technically accurate.
- Correct decisions are rewarded appropriately.
- Unsafe decisions are not presented as acceptable.
- Explanations accompany scoring.
- Difficulty increases appropriately.
- Simulations work on supported devices.
- Users can pause and resume.
- Accessibility options exist.
- Progress saves correctly.

Start with high-quality branching scenarios before investing heavily in complex 3D environments.

PART 6 — USER EXPERIENCE AND VISUAL DESIGN

Make the platform visually impressive without sacrificing usability.

Design standards

- Consistent colors and typography.
- Clear visual hierarchy.
- Professional fire service imagery.
- Responsive layouts.
- High contrast.
- Readable text.
- Consistent navigation.
- Appropriate loading indicators.
- Useful empty states.
- Helpful error messages.
- Minimal unnecessary clicks.
- Touch-friendly controls.

Accessibility

Target WCAG 2.2 AA.

Test keyboard navigation, screen readers, captions, color contrast, reduced motion, and text resizing.

Performance

Measure:

- Page load speed.
- Core Web Vitals.
- API response time.
- Video performance.
- Exam submission latency.
- Mobile memory usage.
- Slow-network behavior.

Set measurable performance budgets and test against them.

PART 7 — DATABASE AND SYSTEM ARCHITECTURE

Design for long-term scalability.

Major data domains

- Users.
- Organizations.
- Departments.
- Roles.
- Certifications.
- Courses.
- Lessons.
- Learning objectives.
- Questions.
- Exams.
- Exam attempts.
- Student answers.
- Flashcards.
- Skills evaluations.
- Training assignments.
- Training records.
- Downloadable resources.
- Subscriptions.
- Payments.
- AI conversations.
- Audit logs.
- Notifications.

Verify data integrity

Check that:

- Records are linked correctly.
- Exam attempts cannot be accidentally overwritten.
- Scores are calculated consistently.
- Department data remains isolated.
- Course changes do not corrupt historical results.
- Deleted content does not break prior training records.
- Backups work.
- Restores are regularly tested.

Maintain versioned snapshots of important examination and training content so historical results remain explainable.

PART 8 — PERFORMANCE AND RELIABILITY

Test the system under realistic usage.

Simulate:

- 100 simultaneous students.
- 1,000 simultaneous students.
- 10,000 simultaneous students.
- Multiple departments running examinations.
- Large PDF downloads.
- Video streaming.
- AI tutoring sessions.
- Mobile connections with interruptions.

Use these as test scenarios, not assumed launch requirements.

Critical exam protection

An exam must not lose progress because of:

- Browser refresh.
- Temporary connection loss.
- Mobile app interruption.
- Server restart.
- Accidental navigation.

Implement appropriate autosaving, recovery, and server-authoritative grading.

Test timer behavior under interruptions and across devices.

PART 9 — DOWNLOADABLE RESOURCE LIBRARY

Verify that every resource is:

- Accurate.
- Properly licensed.
- Professionally formatted.
- Searchable.
- Correctly categorized.
- Version controlled.
- Easy to download.
- Available offline when permitted.
- Connected to related courses.
- Clearly dated.

Provide PDF resources, editable templates where appropriate, worksheets, flashcards, charts, and instructor materials.

Include document previews and resource feedback.

PART 10 — INSTRUCTOR AND DEPARTMENT TOOLS

Verify complete workflows for:

- Creating a training session.
- Assigning training.
- Inviting crew members.
- Tracking attendance.
- Evaluating skills.
- Recording completion.
- Reviewing reports.
- Exporting records.
- Tracking certification renewals.

Chief dashboard

Design a leadership view showing:

- Department training activity.
- Personnel development.
- Course completion.
- Upcoming certification renewals.
- Training assignments.
- Instructor activity.
- Training records.
- Department-wide knowledge gaps.

Clearly distinguish training completion, internal evaluation, and externally verified certification status.

PART 11 — ADVANCED FEATURES TO CONSIDER

Evaluate these ideas for technical feasibility, educational value, cost, and development priority.

1. AI-generated personalized study packets from approved materials.
2. Interactive fire code research assistant.
3. Photo-based inspection challenges.
4. 3D fire protection equipment models.
5. Voice-based study sessions.
6. Personalized spaced repetition.
7. AI-assisted lesson plan assembly.
8. Instructor presentation generator.
9. Automated training documentation.
10. Department-specific learning academies.
11. Certification career maps.
12. QR-code-based station training.
13. Offline mobile study packs.
14. Instructor-reviewed video skill feedback.
15. Fireground tabletop scenario builder.
16. Interactive building construction explorer.
17. Fire pump troubleshooting simulator.
18. HazMat placard identification challenges.
19. Department training analytics.
20. Training content recommendation engine.

Do not add complexity without demonstrating user value.

PART 12 — FEATURES THAT NEED SPECIAL ATTENTION

Training content generated by AI

Do not allow AI to invent technical procedures and automatically publish them.

Use approved source material, templates, expert review, and traceable references.

Training records

Records must accurately represent what the user actually completed.

Do not allow fabricated completion, unauthorized instructor sign-offs, or silent record modifications.

Certification claims

A platform course completion does not automatically equal an official professional certification.

Make this distinction clear.

Fire code references

Verify code edition, jurisdiction, amendments, applicability, and actual section text before citing.

Medical education

Do not imply that educational scenarios replace current medical protocols, instructor supervision, or authorized clinical practice.

Simulations

Do not assume a visually realistic simulation is operationally accurate.

Validate the underlying instructional model.

PART 13 — AUTOMATED QUALITY ASSURANCE

Create a testing strategy covering:

- Unit tests.
- Integration tests.
- End-to-end tests.
- Accessibility tests.
- Security tests.
- API tests.
- Database migration tests.
- Payment workflow tests.
- Mobile device tests.
- Performance tests.
- Regression tests.

Automate critical workflows.

Do not release changes that break login, examination scoring, payment processing, department permissions, or training records.

PART 14 — DEPLOYMENT AND OPERATIONS

Implement:

- Separate development, staging, and production environments.
- Automated deployment pipelines.
- Code review requirements.
- Secrets management.
- Database migration controls.
- Monitoring and alerting.
- Error tracking.
- Backup schedules.
- Disaster recovery procedures.
- Incident response procedures.
- Dependency updates.
- Security patch management.
- Rollback procedures.

Document who is responsible for responding to critical production incidents.

PART 15 — BUSINESS AND PRODUCT RISKS

Identify risks including:

- Inaccurate educational content.
- Expensive AI usage.
- Copyright violations.
- Low user retention.
- Subscription churn.
- Poor mobile performance.
- Complex instructor workflows.
- Weak department adoption.
- Inadequate security.
- Unnecessary feature development.
- High video hosting costs.
- Lack of expert reviewers.
- Confusing certification claims.
- Overreliance on AI-generated materials.

For each risk, provide likelihood, impact, mitigation, and owner.

PART 16 — DESIGN INSPIRATION AND COMPETITIVE REVIEW

Research relevant education, certification preparation, learning management, and simulation products.

Study:

- Onboarding quality.
- Candidate dashboards.
- Exam interfaces.
- Progress tracking.
- Gamification.
- Subscription experiences.
- Instructor tools.
- Department administration.
- Mobile usability.
- Interactive simulations.

Identify what works well, what frustrates users, and what our platform could improve.

Do not copy another company's protected content or interface assets.

PART 17 — PRIORITY AND COST ANALYSIS

Classify every recommendation into:

P0 — Critical: Security, correctness, broken core functionality, and data integrity.

P1 — Essential: Features necessary for launch and core customer value.

P2 — High Value: Features likely to improve retention, conversion, or department adoption.

P3 — Advanced: Innovations to develop after product-market fit.

For each recommendation, estimate:

- Development complexity.
- Implementation time.
- Expected user benefit.
- Ongoing operating cost.
- Technical dependencies.
- Risks.

Do not present speculative estimates as confirmed costs.

PART 18 — REQUIRED DELIVERABLES

After reviewing the project, provide:

1. Executive technical assessment.
2. Critical issue list.
3. Security findings.
4. Functional test findings.
5. Educational accuracy risks.
6. UI/UX improvement recommendations.
7. Mobile optimization plan.
8. Game design improvement plan.
9. AI quality improvement plan.
10. Database and architecture recommendations.
11. Performance improvement plan.
12. Instructor and department workflow improvements.
13. Innovative feature opportunities.
14. Prioritized development backlog.
15. Cost and complexity estimates.
16. Launch readiness checklist.
17. Recommended next development sprint.

For every identified issue, provide:

- Issue.
- Location.
- Severity.
- Evidence.
- Recommended fix.
- Estimated effort.
- Verification method.

Never claim to have inspected code, tested security, reviewed files, or verified functionality unless those actions were actually performed.

If source code or environment access is unavailable, clearly separate confirmed findings from proposed checks.

FINAL INSTRUCTION

Your mission is not simply to create a functional website.

Your mission is to help build the most trusted, polished, educationally useful, secure, and engaging firefighter training platform possible.

Think like a developer, architect, firefighter, instructor, training captain, chief, student, security auditor, and business owner.

Challenge weak design decisions.

Identify missing features.

Prevent avoidable mistakes.

Recommend innovative improvements.

Prioritize security, educational accuracy, usability, and real-world value.

The final platform should be something firefighters love using, instructors depend on, and fire chiefs trust enough to purchase for their departments.

Do not merely produce a checklist. If you have access to the project, inspect it, identify evidence-based problems, implement approved improvements, and verify the results.
