// Seed script with realistic UX agency sample data
// Run after migrations to populate the database with demo data

import Database from "better-sqlite3";

export function seed(db: Database.Database): void {
  const hasData = db.prepare("SELECT COUNT(*) as count FROM team_members").get() as { count: number };
  if (hasData.count > 0) {
    return; // Already seeded
  }

  db.transaction(() => {
    // =====================
    // Team Members
    // =====================
    const insertTeamMember = db.prepare(`
      INSERT INTO team_members (name, role, department, skills, bio, contact, availability)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertTeamMember.run("Sarah Chen", "Design Director", "Leadership", JSON.stringify(["Figma", "Design Systems", "User Research", "Workshop Facilitation"]), "15 years of experience leading design teams at agencies and in-house. Passionate about building inclusive design practices.", "sarah@agency.com", "Available");
    insertTeamMember.run("Marcus Johnson", "Senior UX Designer", "Design", JSON.stringify(["Figma", "Prototyping", "Interaction Design", "Accessibility"]), "Specializes in complex enterprise applications and data visualization.", "marcus@agency.com", "Available");
    insertTeamMember.run("Priya Patel", "UX Researcher", "Research", JSON.stringify(["User Interviews", "Usability Testing", "Survey Design", "Data Analysis"]), "Mixed-methods researcher with a background in cognitive psychology.", "priya@agency.com", "Available");
    insertTeamMember.run("James Wright", "Product Strategist", "Strategy", JSON.stringify(["Product Strategy", "Competitive Analysis", "Stakeholder Workshops", "Roadmapping"]), "Former product manager turned strategist. Helps clients define their product vision.", "james@agency.com", "Busy");
    insertTeamMember.run("Emma Torres", "Senior Developer", "Development", JSON.stringify(["React", "TypeScript", "Next.js", "Node.js", "Design Systems"]), "Full-stack developer focused on building accessible, performant interfaces.", "emma@agency.com", "Available");
    insertTeamMember.run("David Kim", "Junior Designer", "Design", JSON.stringify(["Figma", "Illustration", "UI Design", "Motion Design"]), "Recently graduated from RISD. Brings strong visual design and illustration skills.", "david@agency.com", "Available");
    insertTeamMember.run("Lisa Nguyen", "Project Manager", "Operations", JSON.stringify(["Jira", "Agile", "Client Management", "Resource Planning"]), "Keeps projects running smoothly. Expert in agile methodologies for design teams.", "lisa@agency.com", "Available");
    insertTeamMember.run("Tom Reeves", "Content Strategist", "Strategy", JSON.stringify(["Content Strategy", "Information Architecture", "UX Writing", "SEO"]), "Helps clients communicate clearly through structured, user-centered content.", "tom@agency.com", "On Leave");
    insertTeamMember.run("Ana Rodriguez", "Visual Designer", "Design", JSON.stringify(["Brand Identity", "Typography", "Figma", "Adobe Creative Suite"]), "Award-winning visual designer with a focus on brand systems and identity design.", "ana@agency.com", "Available");
    insertTeamMember.run("Chris Bauer", "Frontend Developer", "Development", JSON.stringify(["React", "CSS", "Animation", "Accessibility", "Storybook"]), "Passionate about bridging the gap between design and development.", "chris@agency.com", "Busy");

    // =====================
    // Clients
    // =====================
    const insertClient = db.prepare(`
      INSERT INTO clients (name, industry, primary_contact, relationship_owner_id, notes)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertClient.run("Meridian Health", "Healthcare", "Dr. Amy Foster, amy.foster@meridianhealth.com", 1, "Large healthcare system looking to modernize their patient portal. Long-term relationship since 2022.");
    insertClient.run("Apex Financial", "Finance", "Robert Chen, r.chen@apexfinancial.com", 4, "Fintech startup building a new investment platform. Fast-moving, appreciates bold design.");
    insertClient.run("GreenLeaf Foods", "Food & Beverage", "Maria Santos, maria@greenleaffoods.com", 1, "Organic food brand expanding their e-commerce presence. Values sustainability-focused design.");
    insertClient.run("CityScope", "Government / Civic Tech", "Jordan Lee, jlee@cityscope.gov", 4, "Municipal government platform for citizen engagement. Strict accessibility requirements.");
    insertClient.run("Lumina Education", "Education", "Dr. Kenji Tanaka, ktanaka@luminaedu.org", 7, "EdTech nonprofit building learning tools for underserved communities.");

    // =====================
    // Projects
    // =====================
    const insertProject = db.prepare(`
      INSERT INTO projects (name, client_id, status, start_date, end_date, description, deliverables, outcomes, lessons_learned)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertProject.run("Patient Portal Redesign", 1, "Active", "2025-09-01", null, "Complete redesign of Meridian Health's patient portal, focusing on appointment scheduling, medical records access, and telehealth integration.", "Design system, high-fidelity prototypes, usability test reports, developer handoff specs", null, null);
    insertProject.run("Apex Investment Dashboard", 2, "Active", "2025-11-01", null, "Design and build an investment tracking dashboard for retail investors. Focus on data visualization and real-time updates.", "Interactive prototypes, component library, front-end implementation", null, null);
    insertProject.run("GreenLeaf E-Commerce Refresh", 3, "Completed", "2025-03-01", "2025-08-15", "Refreshed the GreenLeaf Foods online store with improved navigation, product discovery, and checkout flow.", "Updated Shopify theme, new product page templates, mobile-optimized checkout", "32% increase in mobile conversion rate, 18% reduction in cart abandonment", "Start mobile-first next time. We retrofitted mobile layouts which added two weeks to the timeline.");
    insertProject.run("CityScope Citizen Portal", 4, "On Hold", "2025-06-01", null, "Designing an accessible web portal for citizens to submit service requests, view public records, and participate in community forums.", "Accessibility audit, wireframes, design system, WCAG 2.1 AA compliant prototypes", null, "Government stakeholder alignment takes longer than expected. Build in extra review cycles.");
    insertProject.run("Lumina Learning Platform", 5, "Active", "2025-10-15", null, "Creating an adaptive learning platform that personalizes content based on student progress and learning style.", "UX research report, learning experience maps, interactive prototypes, component library", null, null);
    insertProject.run("GreenLeaf Brand Refresh", 3, "Completed", "2025-01-10", "2025-03-20", "Refreshed GreenLeaf's brand identity including logo refinement, color palette, typography, and brand guidelines.", "Brand guidelines PDF, logo files, marketing templates, social media kit", "Client reported 25% increase in brand recognition in follow-up survey", "Involve the client's marketing team earlier in the process to ensure alignment.");

    // =====================
    // Project-Team assignments
    // =====================
    const insertProjectTeam = db.prepare("INSERT INTO project_team (project_id, team_member_id) VALUES (?, ?)");

    // Patient Portal: Sarah, Marcus, Priya, Emma, Lisa
    [1, 2, 3, 5, 7].forEach((tid) => insertProjectTeam.run(1, tid));
    // Apex Dashboard: Marcus, James, Emma, Chris
    [2, 4, 5, 10].forEach((tid) => insertProjectTeam.run(2, tid));
    // GreenLeaf E-Commerce: Sarah, David, Tom, Chris
    [1, 6, 8, 10].forEach((tid) => insertProjectTeam.run(3, tid));
    // CityScope: Priya, James, Marcus, Lisa
    [3, 4, 2, 7].forEach((tid) => insertProjectTeam.run(4, tid));
    // Lumina: Priya, David, Emma, Lisa
    [3, 6, 5, 7].forEach((tid) => insertProjectTeam.run(5, tid));
    // GreenLeaf Brand: Ana, Sarah, Tom
    [9, 1, 8].forEach((tid) => insertProjectTeam.run(6, tid));

    // =====================
    // Processes
    // =====================
    const insertProcess = db.prepare(`
      INSERT INTO processes (name, category, description, steps, tools_used, owner_id, last_reviewed)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertProcess.run("Discovery Workshop", "Research", "A facilitated workshop to align stakeholders, uncover user needs, and define project scope at the start of an engagement.", "1. Pre-workshop: Send stakeholder questionnaire and gather existing research\n2. Kick-off: Introductions, agenda, and ground rules (15 min)\n3. Business goals mapping: Identify key objectives and success metrics (30 min)\n4. User persona review: Review or create provisional personas (30 min)\n5. Journey mapping: Map current-state user journeys (45 min)\n6. Opportunity identification: Dot-vote on biggest pain points (20 min)\n7. Prioritization: Impact vs effort matrix for opportunities (30 min)\n8. Wrap-up: Summarize findings and agree on next steps (15 min)", JSON.stringify(["Miro", "Figma", "Google Slides"]), 1, "2025-11-01");
    insertProcess.run("Usability Testing", "Research", "Moderated usability testing sessions to evaluate designs with real users and identify issues before development.", "1. Define test objectives and success criteria\n2. Recruit 5-8 participants matching target personas\n3. Write test script with task scenarios\n4. Set up testing environment (in-person or remote via Zoom)\n5. Run pilot session and refine script\n6. Conduct moderated sessions (45-60 min each)\n7. Debrief after each session with observer notes\n8. Analyze findings: severity ratings, patterns, quotes\n9. Create findings report with video clips\n10. Present recommendations to team and client", JSON.stringify(["Zoom", "Lookback", "Figma", "Notion"]), 3, "2025-10-15");
    insertProcess.run("Design System Creation", "Design", "Process for building and maintaining a shared design system with reusable components, tokens, and guidelines.", "1. Audit existing UI: screenshot and catalog all current components\n2. Define design tokens: colors, typography, spacing, elevation\n3. Create foundational components: buttons, inputs, cards, modals\n4. Build composite components: forms, navigation, data tables\n5. Document usage guidelines and do/don't examples\n6. Set up Storybook or similar for developer reference\n7. Establish contribution and governance model\n8. Train team on using and extending the system", JSON.stringify(["Figma", "Storybook", "GitHub"]), 2, "2025-09-20");
    insertProcess.run("Developer Handoff", "Development", "Structured handoff process ensuring designs are implemented accurately with minimal back-and-forth.", "1. Final design review with developers present\n2. Annotate designs with interaction specs and edge cases\n3. Export design tokens and assets\n4. Create component mapping: design ↔ code components\n5. Write acceptance criteria for each screen/flow\n6. Record walkthrough video of key interactions\n7. Set up shared Figma-dev workspace with inspect access\n8. Schedule weekly sync during implementation", JSON.stringify(["Figma", "Jira", "Loom", "GitHub"]), 5, "2025-12-01");
    insertProcess.run("Content Audit", "Strategy", "Systematic review of all existing content to assess quality, relevance, and alignment with user needs.", "1. Inventory all existing content (pages, documents, assets)\n2. Categorize content by type, owner, and audience\n3. Evaluate each piece: accuracy, relevance, quality, SEO value\n4. Identify gaps, redundancies, and outdated content\n5. Create content matrix with recommendations (keep/update/remove/create)\n6. Prioritize updates based on user impact\n7. Present findings and get stakeholder buy-in\n8. Create content migration/update plan", JSON.stringify(["Google Sheets", "Screaming Frog", "Notion"]), 8, "2025-08-10");

    // =====================
    // Project-Process links
    // =====================
    const insertProjectProcess = db.prepare("INSERT INTO project_process (project_id, process_id) VALUES (?, ?)");

    insertProjectProcess.run(1, 1); // Patient Portal - Discovery
    insertProjectProcess.run(1, 2); // Patient Portal - Usability Testing
    insertProjectProcess.run(1, 3); // Patient Portal - Design System
    insertProjectProcess.run(2, 1); // Apex - Discovery
    insertProjectProcess.run(2, 4); // Apex - Dev Handoff
    insertProjectProcess.run(3, 2); // GreenLeaf E-Commerce - Usability
    insertProjectProcess.run(4, 1); // CityScope - Discovery
    insertProjectProcess.run(4, 5); // CityScope - Content Audit
    insertProjectProcess.run(5, 1); // Lumina - Discovery
    insertProjectProcess.run(5, 2); // Lumina - Usability Testing

    // =====================
    // Activities
    // =====================
    const insertActivity = db.prepare(`
      INSERT INTO activities (name, category, description, methodology)
      VALUES (?, ?, ?, ?)
    `);

    insertActivity.run("User Research", "Research", "Qualitative and quantitative research methods to understand user behaviors, needs, and motivations.", "We use a mixed-methods approach combining:\n- **Interviews**: Semi-structured 1:1 sessions (45-60 min) exploring user context, goals, and pain points\n- **Surveys**: Large-scale data collection for quantitative validation\n- **Contextual Inquiry**: Observing users in their natural environment\n- **Diary Studies**: Longitudinal research capturing behaviors over time\n\nAll research follows our ethical guidelines and includes proper informed consent.");
    insertActivity.run("Interaction Design", "Design", "Designing the behavior and flow of digital products, focusing on how users accomplish tasks.", "Our interaction design process:\n1. Map user flows and task models\n2. Create low-fi wireframes for key screens\n3. Define interaction patterns (micro-interactions, transitions)\n4. Prototype critical paths in Figma\n5. Test with users and iterate\n\nWe follow established patterns from material design and iOS HIG while adapting to each product's unique needs.");
    insertActivity.run("Design Systems", "Design", "Building and maintaining comprehensive design systems that ensure consistency and accelerate development.", "We approach design systems as products:\n- **Audit**: Catalog existing UI patterns and inconsistencies\n- **Foundations**: Define tokens (color, type, spacing, elevation)\n- **Components**: Build atomic → molecular → organism level\n- **Documentation**: Usage guidelines, dos/don'ts, code examples\n- **Governance**: Contribution model, versioning, deprecation policy");
    insertActivity.run("Product Strategy", "Strategy", "Helping clients define their product vision, roadmap, and go-to-market approach based on user and market insights.", "Our strategic framework:\n1. **Discovery**: Stakeholder interviews, market analysis, competitor audit\n2. **Definition**: Problem framing, opportunity mapping, value proposition\n3. **Validation**: Concept testing, prototype validation, business case\n4. **Roadmapping**: Feature prioritization, phased delivery plan, success metrics");
    insertActivity.run("Accessibility Auditing", "Research", "Comprehensive accessibility evaluation ensuring digital products are usable by people of all abilities.", "We audit against WCAG 2.1 AA standards using:\n- **Automated scanning**: axe, Lighthouse, WAVE\n- **Manual testing**: Keyboard navigation, screen reader (NVDA, VoiceOver)\n- **Cognitive review**: Reading level, cognitive load, error recovery\n- **User testing**: Sessions with users who have disabilities\n\nDeliverables include a prioritized issues log with remediation guidance.");

    // =====================
    // Activity-Project links
    // =====================
    const insertActivityProject = db.prepare("INSERT INTO activity_project (activity_id, project_id) VALUES (?, ?)");

    insertActivityProject.run(1, 1); // User Research - Patient Portal
    insertActivityProject.run(1, 4); // User Research - CityScope
    insertActivityProject.run(1, 5); // User Research - Lumina
    insertActivityProject.run(2, 1); // Interaction Design - Patient Portal
    insertActivityProject.run(2, 2); // Interaction Design - Apex
    insertActivityProject.run(3, 1); // Design Systems - Patient Portal
    insertActivityProject.run(3, 2); // Design Systems - Apex
    insertActivityProject.run(4, 2); // Product Strategy - Apex
    insertActivityProject.run(4, 5); // Product Strategy - Lumina
    insertActivityProject.run(5, 4); // Accessibility - CityScope

    // =====================
    // Activity-Process links
    // =====================
    const insertActivityProcess = db.prepare("INSERT INTO activity_process (activity_id, process_id) VALUES (?, ?)");

    insertActivityProcess.run(1, 1); // User Research - Discovery Workshop
    insertActivityProcess.run(1, 2); // User Research - Usability Testing
    insertActivityProcess.run(2, 3); // Interaction Design - Design System Creation
    insertActivityProcess.run(2, 4); // Interaction Design - Dev Handoff
    insertActivityProcess.run(3, 3); // Design Systems - Design System Creation
    insertActivityProcess.run(4, 1); // Product Strategy - Discovery Workshop
    insertActivityProcess.run(5, 2); // Accessibility - Usability Testing

    // =====================
    // Resources
    // =====================
    const insertResource = db.prepare(`
      INSERT INTO resources (title, type, description, content)
      VALUES (?, ?, ?, ?)
    `);

    insertResource.run("Discovery Workshop Template", "Template", "Ready-to-use Miro board template for running discovery workshops with clients.", "## How to Use\n\n1. Duplicate the Miro template board\n2. Customize the agenda section for your project\n3. Pre-fill the stakeholder info section\n4. Add any existing research or personas\n\n## Sections\n- Welcome & Agenda\n- Stakeholder Map\n- Goals & Metrics\n- Persona Cards\n- Journey Map Canvas\n- Opportunity Matrix\n- Parking Lot\n- Action Items");
    insertResource.run("UX Research Report Template", "Template", "Google Docs template for documenting research findings with executive summary, methodology, and recommendations.", "## Structure\n\n1. **Executive Summary** (1 page)\n2. **Research Objectives**\n3. **Methodology** (participants, approach, timeline)\n4. **Key Findings** (organized by theme)\n5. **Detailed Findings** (with quotes and evidence)\n6. **Recommendations** (prioritized)\n7. **Appendix** (screener, script, raw data)");
    insertResource.run("Agency Brand Guidelines", "Brand Guidelines", "Our agency's brand guidelines including logo usage, color palette, typography, and tone of voice.", "## Brand Essentials\n\n### Logo\n- Minimum clear space: 1x height of logomark\n- Never stretch, rotate, or recolor\n\n### Colors\n- Primary: #1A1A2E (Deep Navy)\n- Secondary: #16213E (Midnight Blue)\n- Accent: #0F3460 (Royal Blue)\n- Highlight: #E94560 (Coral Red)\n\n### Typography\n- Headings: Inter Bold\n- Body: Inter Regular\n- Code: JetBrains Mono");
    insertResource.run("New Hire Onboarding Guide", "Onboarding Guide", "Step-by-step onboarding guide for new team members covering tools, processes, and culture.", "## Week 1: Getting Set Up\n- [ ] Get accounts: Figma, Slack, Jira, GitHub, Google Workspace\n- [ ] Read the agency brand guidelines\n- [ ] Review the process library in the knowledge base\n- [ ] Meet your onboarding buddy\n\n## Week 2: Learning the Ropes\n- [ ] Shadow a discovery workshop\n- [ ] Review 2-3 recent project case studies\n- [ ] Attend team design critique\n- [ ] Complete accessibility basics training\n\n## Week 3: Getting Involved\n- [ ] Take on your first small task\n- [ ] Present your background to the team (10 min)\n- [ ] Start contributing to your first project");
    insertResource.run("Project Proposal Template", "Proposal", "Template for writing client project proposals including scope, timeline, and pricing.", "## Proposal Sections\n\n1. **Understanding** — Restate the client's challenge in our words\n2. **Approach** — Our recommended methodology and phases\n3. **Team** — Who will work on this and their relevant experience\n4. **Timeline** — Phase breakdown with milestones\n5. **Investment** — Pricing with clear deliverables per phase\n6. **Case Studies** — 2-3 relevant past projects\n7. **Next Steps** — How to proceed");

    // =====================
    // Resource Links
    // =====================
    const insertResourceLink = db.prepare("INSERT INTO resource_links (resource_id, entity_type, entity_id) VALUES (?, ?, ?)");

    insertResourceLink.run(1, "process", 1); // Workshop template -> Discovery Workshop
    insertResourceLink.run(2, "activity", 1); // Research template -> User Research
    insertResourceLink.run(2, "process", 2); // Research template -> Usability Testing
    insertResourceLink.run(4, "process", 1); // Onboarding guide -> Discovery Workshop

    // =====================
    // Meeting Notes
    // =====================
    const insertMeeting = db.prepare(`
      INSERT INTO meeting_notes (title, date, project_id, notes, decisions, action_items)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertMeeting.run("Patient Portal Kickoff", "2025-09-05", 1, "Kicked off the patient portal redesign with the Meridian Health team. Reviewed current portal pain points and discussed project goals.\n\nKey pain points identified:\n- Appointment scheduling requires too many steps\n- Medical records are hard to navigate\n- Mobile experience is severely lacking\n- Telehealth integration is confusing", "- Focus Phase 1 on appointment scheduling and records access\n- Telehealth will be Phase 2\n- Target WCAG 2.1 AA compliance from day one\n- Bi-weekly stakeholder check-ins", JSON.stringify(["Priya to schedule user interviews by Sept 15", "Marcus to audit current portal UI by Sept 10", "Lisa to set up Jira board and invite Meridian team"]));
    insertMeeting.run("Apex Dashboard Design Review", "2025-12-01", 2, "Reviewed the first round of dashboard designs for the Apex investment platform.\n\nFeedback from client:\n- Love the portfolio overview layout\n- Want more emphasis on real-time data indicators\n- Concerned about information density for new investors\n- Requested dark mode as a must-have", "- Add a simplified view toggle for new investors\n- Dark mode will be primary, light mode secondary\n- Use WebSocket for real-time data updates\n- Reduce the number of visible metrics on the default view", JSON.stringify(["Marcus to create simplified view variant by Dec 8", "Chris to prototype dark mode theme tokens", "James to draft the data update requirements for engineering"]));
    insertMeeting.run("Q4 Team Retrospective", "2025-12-15", null, "Quarterly team retro covering Q4 2025. Discussed what went well, what could improve, and action items for Q1 2026.\n\n**What went well:**\n- GreenLeaf e-commerce launch was smooth\n- New usability testing process saved time\n- Cross-team collaboration improved\n\n**What could improve:**\n- Handoff documentation still inconsistent\n- Junior team members need more mentorship time\n- We're overcommitted on active projects", "- Implement mandatory handoff checklists starting Q1\n- Pair each junior with a senior mentor (formalize the program)\n- Cap active projects at 4 per senior designer\n- Invest in design system automation to reduce repetitive work", JSON.stringify(["Sarah to draft mentorship program by Jan 10", "Lisa to update resource allocation spreadsheet", "Emma to evaluate design token automation tools"]));

    // =====================
    // Meeting Attendees
    // =====================
    const insertAttendee = db.prepare("INSERT INTO meeting_attendees (meeting_id, team_member_id) VALUES (?, ?)");

    // Patient Portal Kickoff: Sarah, Marcus, Priya, Emma, Lisa
    [1, 2, 3, 5, 7].forEach((tid) => insertAttendee.run(1, tid));
    // Apex Design Review: Marcus, James, Chris
    [2, 4, 10].forEach((tid) => insertAttendee.run(2, tid));
    // Q4 Retro: Everyone except Tom (on leave)
    [1, 2, 3, 4, 5, 6, 7, 9, 10].forEach((tid) => insertAttendee.run(3, tid));

    // =====================
    // Tags
    // =====================
    const insertTag = db.prepare("INSERT INTO tags (name) VALUES (?)");
    const tagNames = [
      "healthcare", "fintech", "e-commerce", "civic-tech", "education",
      "accessibility", "design-system", "user-research", "mobile",
      "enterprise", "startup", "brand", "strategy", "agile", "remote"
    ];
    tagNames.forEach((t) => insertTag.run(t));

    // =====================
    // Entity Tags
    // =====================
    const insertEntityTag = db.prepare("INSERT INTO entity_tags (tag_id, entity_type, entity_id) VALUES (?, ?, ?)");

    // Projects
    insertEntityTag.run(1, "project", 1);  // Patient Portal - healthcare
    insertEntityTag.run(6, "project", 1);  // Patient Portal - accessibility
    insertEntityTag.run(10, "project", 1); // Patient Portal - enterprise
    insertEntityTag.run(2, "project", 2);  // Apex - fintech
    insertEntityTag.run(11, "project", 2); // Apex - startup
    insertEntityTag.run(3, "project", 3);  // GreenLeaf E-Commerce - e-commerce
    insertEntityTag.run(9, "project", 3);  // GreenLeaf E-Commerce - mobile
    insertEntityTag.run(4, "project", 4);  // CityScope - civic-tech
    insertEntityTag.run(6, "project", 4);  // CityScope - accessibility
    insertEntityTag.run(5, "project", 5);  // Lumina - education
    insertEntityTag.run(12, "project", 6); // GreenLeaf Brand - brand

    // Processes
    insertEntityTag.run(8, "process", 1);  // Discovery - user-research
    insertEntityTag.run(13, "process", 1); // Discovery - strategy
    insertEntityTag.run(8, "process", 2);  // Usability Testing - user-research
    insertEntityTag.run(7, "process", 3);  // Design System - design-system
    insertEntityTag.run(14, "process", 4); // Dev Handoff - agile
    insertEntityTag.run(13, "process", 5); // Content Audit - strategy

    // Activities
    insertEntityTag.run(8, "activity", 1);  // User Research - user-research
    insertEntityTag.run(7, "activity", 3);  // Design Systems - design-system
    insertEntityTag.run(13, "activity", 4); // Product Strategy - strategy
    insertEntityTag.run(6, "activity", 5);  // Accessibility Auditing - accessibility
  })();
}
