/**
 * Quarterly performance goal templates imported from the role workbook.
 * Every role template totals 100% weightage.
 */
export const GOAL_TEMPLATES = [
  {
    id: 'junior-frontend',
    role: 'Junior Frontend Developer',
    level: 'Junior',
    track: 'Frontend',
    goals: [
      {
        goal: 'Deliver assigned screens',
        expectation:
          'Complete at least 90% of agreed stories by the sprint deadline. Flag blockers within one working day.',
        evidence: 'Sprint tickets and acceptance notes',
        weightage: 30,
      },
      {
        goal: 'Match approved designs',
        expectation:
          'Check every changed screen at mobile and desktop widths in the agreed browsers. Resolve layout differences before handoff.',
        evidence: 'Screenshots and browser checklist',
        weightage: 25,
      },
      {
        goal: 'Handle API responses',
        expectation:
          'Show loading, empty, success and error states for every new data view. Verify that retry works after a failed request.',
        evidence: 'Component tests or demo recordings',
        weightage: 20,
      },
      {
        goal: 'Prevent repeat defects',
        expectation:
          'Add a regression test for each reproducible form or navigation bug you fix. Run it before merging.',
        evidence: 'Test results linked to bug tickets',
        weightage: 15,
      },
      {
        goal: 'Reuse UI components',
        expectation:
          'Use a shared component in two features and document one example that another developer can follow.',
        evidence: 'Pull requests and usage example',
        weightage: 10,
      },
    ],
  },
  {
    id: 'senior-frontend',
    role: 'Senior Frontend Developer',
    level: 'Senior',
    track: 'Frontend',
    goals: [
      {
        goal: 'Own feature delivery',
        expectation:
          'Lead two features from design review through release. Confirm API dependencies before coding and verify each feature after launch.',
        evidence: 'Release notes and verification logs',
        weightage: 25,
      },
      {
        goal: 'Improve responsiveness',
        expectation:
          'Reduce median time to display results by 15% on one slow screen. Compare five runs before and after with the same device and data.',
        evidence: 'Performance traces and timings',
        weightage: 25,
      },
      {
        goal: 'Simplify shared code',
        expectation:
          'Replace duplicate logic in at least three screens with one tested component or hook. Document how to migrate existing callers.',
        evidence: 'Code comparison and migration notes',
        weightage: 20,
      },
      {
        goal: 'Improve accessibility',
        expectation:
          'Review two critical workflows for keyboard access, focus order and form labels. Fix all blocking issues found before release.',
        evidence: 'Accessibility checklist and retest results',
        weightage: 15,
      },
      {
        goal: 'Develop junior engineers',
        expectation:
          'Run two pairing sessions each month. Help a junior developer plan and independently deliver one feature by quarter end.',
        evidence: 'Pairing notes and reviewed feature',
        weightage: 15,
      },
    ],
  },
  {
    id: 'junior-backend',
    role: 'Junior Backend Developer',
    level: 'Junior',
    track: 'Backend',
    goals: [
      {
        goal: 'Deliver API changes',
        expectation:
          'Complete at least 90% of agreed endpoint changes by their due dates. Check each response against the approved API specification.',
        evidence: 'Sprint board and API examples',
        weightage: 30,
      },
      {
        goal: 'Validate requests',
        expectation:
          'For every new endpoint, test valid input, missing fields and invalid values. Verify access restrictions where applicable.',
        evidence: 'Request tests and response codes',
        weightage: 25,
      },
      {
        goal: 'Protect data integrity',
        expectation:
          'Test every changed write operation for successful saves and failed requests. Confirm failed requests leave no partial data.',
        evidence: 'Database integration tests',
        weightage: 20,
      },
      {
        goal: 'Resolve assigned defects',
        expectation:
          'Fix at least 90% of assigned defects within agreed deadlines. Record the cause and add a test for each fix.',
        evidence: 'Issue history and test results',
        weightage: 15,
      },
      {
        goal: 'Maintain API documentation',
        expectation:
          'Update examples for each changed endpoint before handoff. Ask a frontend developer to verify one example each sprint that includes API work.',
        evidence: 'API documentation and review comments',
        weightage: 10,
      },
    ],
  },
  {
    id: 'senior-backend',
    role: 'Senior Backend Developer',
    level: 'Senior',
    track: 'Backend',
    goals: [
      {
        goal: 'Design reliable services',
        expectation:
          'Document design choices, failure handling and rollout steps for two major service changes. Review them with affected teams before implementation.',
        evidence: 'Design records and review decisions',
        weightage: 25,
      },
      {
        goal: 'Reduce API latency',
        expectation:
          'Reduce the 95th percentile response time of one priority endpoint by 20% under the same load, without increasing the error rate.',
        evidence: 'Before and after load tests',
        weightage: 25,
      },
      {
        goal: 'Make data changes safer',
        expectation:
          'Rehearse each high-risk migration on representative test data. Verify record counts and demonstrate recovery before release.',
        evidence: 'Migration logs and recovery results',
        weightage: 20,
      },
      {
        goal: 'Improve incident response',
        expectation:
          'Add actionable alerts and recovery instructions for two critical failure scenarios. Validate both in a team exercise.',
        evidence: 'Alert history and exercise notes',
        weightage: 15,
      },
      {
        goal: 'Coach backend developers',
        expectation:
          'Review two service changes with a junior developer each month. Have them lead one design review by quarter end.',
        evidence: 'Review notes and design proposal',
        weightage: 15,
      },
    ],
  },
  {
    id: 'junior-tester',
    role: 'Junior Tester',
    level: 'Junior',
    track: 'QA',
    goals: [
      {
        goal: 'Cover acceptance criteria',
        expectation:
          'Map every assigned acceptance criterion to a test case before execution. Include an invalid input or boundary case where relevant.',
        evidence: 'Linked stories and test cases',
        weightage: 30,
      },
      {
        goal: 'Execute planned tests',
        expectation:
          'Run at least 95% of available assigned cases by the test deadline. Report blocked cases the same day with the reason.',
        evidence: 'Test run report and blocker log',
        weightage: 25,
      },
      {
        goal: 'Write reproducible defects',
        expectation:
          'Include the build, steps, expected result and actual result in every defect report. Aim for 90% reproducibility without follow-up.',
        evidence: 'Defect reports and triage notes',
        weightage: 20,
      },
      {
        goal: 'Verify fixes promptly',
        expectation:
          'Retest at least 90% of fixes within one working day of receiving a testable build. Check one related workflow for each fix.',
        evidence: 'Retest timestamps and results',
        weightage: 15,
      },
      {
        goal: 'Build automation skills',
        expectation:
          'Automate two stable smoke tests with a mentor. Demonstrate five consecutive successful runs on an unchanged build.',
        evidence: 'Test scripts and run history',
        weightage: 10,
      },
    ],
  },
  {
    id: 'senior-tester',
    role: 'Senior Tester',
    level: 'Senior',
    track: 'QA',
    goals: [
      {
        goal: 'Plan testing by risk',
        expectation:
          'Before each release, rank affected workflows by impact. Assign a tester and define exit criteria for every high-risk workflow.',
        evidence: 'Test strategy and coverage map',
        weightage: 25,
      },
      {
        goal: 'Expand regression automation',
        expectation:
          'Automate five priority regression scenarios and integrate them into the build pipeline. Investigate inconsistent results across ten runs.',
        evidence: 'Pipeline reports and test scripts',
        weightage: 25,
      },
      {
        goal: 'Prevent recurring defects',
        expectation:
          'Review three production or late-stage defects. Add a regression check for each missed scenario and verify it catches the original failure.',
        evidence: 'Defect analysis and replay results',
        weightage: 20,
      },
      {
        goal: 'Assess release readiness',
        expectation:
          'Before every release decision, report critical test results, unresolved defects and untested areas. Recommend whether to proceed and explain why.',
        evidence: 'Release assessment and decision log',
        weightage: 15,
      },
      {
        goal: 'Coach junior testers',
        expectation:
          'Review two test suites per month with junior testers. Verify that the next revision covers the missed risks you identified.',
        evidence: 'Review comments and revised cases',
        weightage: 15,
      },
    ],
  },
  {
    id: 'tech-lead',
    role: 'Tech Lead',
    level: 'Lead',
    track: 'Leadership',
    goals: [
      {
        goal: 'Manage project milestones',
        expectation:
          'Deliver at least 90% of agreed milestones on time. Review dependencies weekly and assign an owner and next step to each delivery risk.',
        evidence: 'Milestone tracker and risk log',
        weightage: 25,
      },
      {
        goal: 'Guide technical decisions',
        expectation:
          'Lead two cross-team design reviews. Record alternatives, trade-offs and the chosen approach before implementation begins.',
        evidence: 'Decision records and review notes',
        weightage: 25,
      },
      {
        goal: 'Improve release reliability',
        expectation:
          'For every major release, confirm test results, monitoring and rollback ownership. Run one recovery exercise during the quarter.',
        evidence: 'Release checklist and exercise report',
        weightage: 20,
      },
      {
        goal: 'Grow team ownership',
        expectation:
          'Agree on one development goal with each direct report. Review progress monthly and delegate one feature through release to a team member.',
        evidence: 'Development plans and feature reviews',
        weightage: 15,
      },
      {
        goal: 'Resolve cross-team blockers',
        expectation:
          'Assign an owner to each cross-team blocker within one working day. Share a weekly update covering impact, decisions and revised dates.',
        evidence: 'Blocker log and stakeholder updates',
        weightage: 15,
      },
    ],
  },
  {
    id: 'business-analyst',
    role: 'Business Analyst',
    level: 'Analyst',
    track: 'Product',
    goals: [
      {
        goal: 'Define clear requirements',
        expectation:
          'Prepare at least 90% of planned stories before sprint planning. Include the user need, business rules and testable acceptance criteria.',
        evidence: 'Backlog history and readiness checklist',
        weightage: 30,
      },
      {
        goal: 'Confirm stakeholder decisions',
        expectation:
          'Share workshop decisions within two working days. Record an owner and due date for each open question and confirm key rules before development.',
        evidence: 'Meeting notes and approvals',
        weightage: 20,
      },
      {
        goal: 'Assess scope changes',
        expectation:
          'Document the impact of every proposed change on workflows, dependencies and delivery dates before seeking approval. Update affected stories after approval.',
        evidence: 'Change register and linked stories',
        weightage: 20,
      },
      {
        goal: 'Coordinate user acceptance',
        expectation:
          'Map each critical business workflow to a user acceptance test. Record outcomes, unresolved issues and the business owner’s decision before release.',
        evidence: 'Acceptance results and sign-off',
        weightage: 20,
      },
      {
        goal: 'Measure business outcomes',
        expectation:
          'Choose one released workflow, agree on a success measure and record its baseline. Compare results after launch and recommend one improvement.',
        evidence: 'Baseline, follow-up data and recommendation',
        weightage: 10,
      },
    ],
  },
  {
    id: 'solution-architect',
    role: 'Solution Architect',
    level: 'Principal',
    track: 'Architecture',
    goals: [
      {
        goal: 'Define end-to-end architecture',
        expectation:
          'Produce approved architecture blueprints for two priority initiatives covering system boundaries, integrations, security and non-functional requirements.',
        evidence: 'Architecture diagrams, ADRs and sign-off notes',
        weightage: 25,
      },
      {
        goal: 'Ensure scalability & reliability',
        expectation:
          'Identify the top three bottlenecks or single points of failure across active platforms. Define and validate mitigation plans with engineering leads.',
        evidence: 'Capacity plans, risk register and review records',
        weightage: 25,
      },
      {
        goal: 'Align technical & business goals',
        expectation:
          'Partner with product and business stakeholders to translate roadmap requirements into phased, cost-effective technical solutions with clear trade-offs.',
        evidence: 'Proposal documents and stakeholder approvals',
        weightage: 20,
      },
      {
        goal: 'Standardize governance & security',
        expectation:
          'Review major releases against security, data privacy, API and cloud governance standards. Resolve high-severity architectural gaps before go-live.',
        evidence: 'Governance checklists and review decisions',
        weightage: 15,
      },
      {
        goal: 'Mentor tech leads & engineers',
        expectation:
          'Host two architecture review sessions each month. Coach tech leads on making documented design decisions and reducing cross-team coupling.',
        evidence: 'Session notes and reviewed design records',
        weightage: 15,
      },
    ],
  },
];

export const findGoalTemplate = (id) => GOAL_TEMPLATES.find((t) => t.id === id) || null;
