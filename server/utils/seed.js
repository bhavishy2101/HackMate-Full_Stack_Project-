// ============================================================
// DATABASE SEED SCRIPT
// Run with: npm run seed (from /server directory)
// Clears existing data and inserts realistic demo data.
// Creates 3 demo accounts for grading/live demo.
//
// DEMO CREDENTIALS:
//   Admin:       admin@hackmate.dev  / Admin@123
//   Team Leader: aarav@hackmate.dev  / User@123
//   Solo User:   priya@hackmate.dev  / User@123
// ============================================================
require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');

// Import all models
const User            = require('../models/User');
const Hackathon       = require('../models/Hackathon');
const Team            = require('../models/Team');
const TeamApplication = require('../models/TeamApplication');
const Invitation      = require('../models/Invitation');
const Conversation    = require('../models/Conversation');
const Message         = require('../models/Message');
const Notification    = require('../models/Notification');
const Report          = require('../models/Report');

const bcrypt = require('bcryptjs');

const seed = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    if (process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // ── Idempotent: Clear all existing data first ──────────
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}), Hackathon.deleteMany({}), Team.deleteMany({}),
      TeamApplication.deleteMany({}), Invitation.deleteMany({}),
      Conversation.deleteMany({}), Message.deleteMany({}),
      Notification.deleteMany({}), Report.deleteMany({}),
    ]);
    console.log('Existing data cleared');

    // ── Hash passwords ─────────────────────────────────────
    const adminHash   = await bcrypt.hash('Admin@123', 10);
    const userHash    = await bcrypt.hash('User@123', 10);

    // ── CREATE USERS ───────────────────────────────────────
    console.log('Creating demo users...');

    const admin = await User.create({
      name:            'Admin HackMate',
      email:           'admin@hackmate.dev',
      passwordHash:    adminHash,
      role:            'admin',
      college:         'HackMate Platform',
      courseOrRole:    'Platform Administrator',
      bio:             'Managing the HackMate platform – ensuring quality hackathons and teams.',
      avatarUrl:       '',
      availability:    'Available',
      lookingForTeam:  false,
    });

    const aarav = await User.create({
      name:         'Aarav Shah',
      email:        'aarav@hackmate.dev',
      passwordHash: userHash,
      role:         'participant',
      college:      'IIT Bombay',
      courseOrRole: 'B.Tech Computer Science, 3rd Year',
      location:     { city: 'Mumbai', state: 'Maharashtra' },
      bio:          'Passionate Full Stack developer with 3 hackathon wins. Love building scalable products that solve real problems.',
      skills: [
        { name: 'React',    level: 'Advanced' },
        { name: 'Node.js',  level: 'Advanced' },
        { name: 'MongoDB',  level: 'Intermediate' },
        { name: 'Python',   level: 'Intermediate' },
        { name: 'Docker',   level: 'Beginner' },
      ],
      preferredRoles:  ['Full Stack', 'Backend'],
      experienceLevel: '3-5 Hackathons',
      availability:    'In a Team',
      lookingForTeam:  false,
      links: {
        github:    'https://github.com/aaravshah',
        linkedin:  'https://linkedin.com/in/aaravshah',
        portfolio: 'https://aaravshah.dev',
      },
    });

    const priya = await User.create({
      name:         'Priya Nair',
      email:        'priya@hackmate.dev',
      passwordHash: userHash,
      role:         'participant',
      college:      'NIT Trichy',
      courseOrRole: 'M.Tech AI & Data Science, 1st Year',
      location:     { city: 'Mumbai', state: 'Maharashtra' },
      bio:          'AI/ML researcher and Full Stack developer. Published 2 papers on NLP. Looking for a team to build something impactful at Smart India Hackathon!',
      skills: [
        { name: 'Python',         level: 'Advanced' },
        { name: 'TensorFlow',     level: 'Advanced' },
        { name: 'React',          level: 'Intermediate' },
        { name: 'FastAPI',        level: 'Intermediate' },
        { name: 'Data Analysis',  level: 'Advanced' },
      ],
      preferredRoles:  ['AI/ML Engineer', 'Full Stack'],
      experienceLevel: '1-2 Hackathons',
      availability:    'Available',
      lookingForTeam:  true,
      links: {
        github:    'https://github.com/priyanair',
        linkedin:  'https://linkedin.com/in/priyanair',
        portfolio: 'https://priyanair.in',
      },
    });

    // Additional demo participants
    const rahul = await User.create({
      name: 'Rahul Verma', email: 'rahul@hackmate.dev', passwordHash: userHash,
      role: 'participant', college: 'BITS Pilani', courseOrRole: 'B.Tech ECE, 4th Year',
      location: { city: 'Hyderabad', state: 'Telangana' },
      bio: 'UI/UX designer with a knack for creating beautiful and functional products. Figma wizard.',
      skills: [
        { name: 'Figma',    level: 'Advanced' },
        { name: 'React',    level: 'Intermediate' },
        { name: 'CSS',      level: 'Advanced' },
        { name: 'Prototyping', level: 'Advanced' },
      ],
      preferredRoles: ['UI/UX Designer', 'Frontend'],
      experienceLevel: '1-2 Hackathons', availability: 'Available', lookingForTeam: true,
    });

    const kavya = await User.create({
      name: 'Kavya Reddy', email: 'kavya@hackmate.dev', passwordHash: userHash,
      role: 'participant', college: 'VIT Vellore', courseOrRole: 'B.Tech IT, 2nd Year',
      location: { city: 'Bangalore', state: 'Karnataka' },
      bio: 'DevOps enthusiast and cloud architect. AWS Certified. Passionate about CI/CD and infrastructure automation.',
      skills: [
        { name: 'AWS',        level: 'Advanced' },
        { name: 'Docker',     level: 'Advanced' },
        { name: 'Kubernetes', level: 'Intermediate' },
        { name: 'GitHub Actions', level: 'Advanced' },
      ],
      preferredRoles: ['DevOps'],
      experienceLevel: 'Beginner', availability: 'Available', lookingForTeam: true,
    });

    const arjun = await User.create({
      name: 'Arjun Mehta', email: 'arjun@hackmate.dev', passwordHash: userHash,
      role: 'participant', college: 'DTU Delhi', courseOrRole: 'B.Tech CSE, 2nd Year',
      location: { city: 'Delhi', state: 'Delhi' },
      bio: 'Mobile app developer specializing in React Native. Built 5 apps on the Play Store.',
      skills: [
        { name: 'React Native', level: 'Advanced' },
        { name: 'JavaScript',   level: 'Advanced' },
        { name: 'Firebase',     level: 'Intermediate' },
      ],
      preferredRoles: ['Mobile Dev', 'Frontend'],
      experienceLevel: '1-2 Hackathons', availability: 'Available', lookingForTeam: true,
    });

    console.log(' Created 6 demo users');

    // ── CREATE HACKATHONS ──────────────────────────────────
    console.log(' Creating hackathons...');
    const sih = await Hackathon.create({
      title: 'Smart India Hackathon 2026',
      organizer: 'Ministry of Education, Government of India',
      college: 'Pan-India (Multiple Nodal Centers)',
      description: 'India\'s biggest hackathon challenging students to solve real-world government and industry problems. 36-hour intense coding marathon with ₹1,00,000+ prizes.',
      mode: 'Offline',
      location: { city: 'Mumbai', state: 'Maharashtra', venue: 'IIT Bombay Campus' },
      startDate: new Date('2026-12-15'),
      endDate: new Date('2026-12-16'),
      registrationDeadline: new Date('2026-11-30'),
      eventStatus: 'Upcoming',
      teamSize: { min: 2, max: 6 },
      tags: ['Government', 'AI/ML', 'HealthTech', 'EdTech', 'AgriTech'],
      prizePool: '₹1,00,000+',
      eligibility: 'Open to all undergraduate and postgraduate students',
      officialUrl: 'https://www.sih.gov.in',
      approvalStatus: 'Approved',
      submittedBy: admin._id,
    });

    const hacknitr = await Hackathon.create({
      title: 'HackNITR 6.0',
      organizer: 'Developer Student Club, NIT Rourkela',
      college: 'NIT Rourkela',
      description: 'One of Odisha\'s biggest tech festivals with 500+ participants competing in tracks like Web3, AI/ML, Open Innovation, and Healthcare. 24-hour hackathon with mentorship from industry leaders.',
      mode: 'Offline',
      location: { city: 'Rourkela', state: 'Odisha', venue: 'NIT Rourkela, Lecture Complex' },
      startDate: new Date('2026-12-01'),
      endDate: new Date('2026-12-02'),
      registrationDeadline: new Date('2026-11-20'),
      eventStatus: 'Upcoming',
      teamSize: { min: 2, max: 4 },
      tags: ['Web3', 'AI/ML', 'Healthcare', 'Open Innovation'],
      prizePool: '₹50,000',
      eligibility: 'Open to all college students across India',
      officialUrl: 'https://hacknitr.com',
      approvalStatus: 'Approved',
      submittedBy: aarav._id,
    });

    const ethindia = await Hackathon.create({
      title: 'ETHIndia 2026',
      organizer: 'ETHIndia Foundation',
      college: '',
      description: 'The world\'s biggest Ethereum hackathon returns to India! Build the future of decentralized applications, DeFi protocols, NFT marketplaces, and Web3 infrastructure. ₹2 Crore+ in prizes.',
      mode: 'Offline',
      location: { city: 'Bangalore', state: 'Karnataka', venue: 'NIMHANS Convention Center' },
      startDate: new Date('2027-01-10'),
      endDate: new Date('2027-01-12'),
      registrationDeadline: new Date('2026-12-20'),
      eventStatus: 'Upcoming',
      teamSize: { min: 1, max: 4 },
      tags: ['Web3', 'Blockchain', 'DeFi', 'NFT', 'Ethereum'],
      prizePool: '₹2,00,00,000+',
      eligibility: 'Open to all developers worldwide',
      officialUrl: 'https://ethindia.co',
      approvalStatus: 'Approved',
      submittedBy: admin._id,
    });

    const synthhacks = await Hackathon.create({
      title: 'SynthHacks 2.0',
      organizer: 'SynthHacks Community',
      college: '',
      description: 'A 48-hour online hackathon focused on AI, generative models, and synthetic data. Build tools that democratize AI for everyone. Fully remote with async collaboration.',
      mode: 'Online',
      location: { city: '', state: '', venue: '' },
      startDate: new Date('2026-11-25'),
      endDate: new Date('2026-11-27'),
      registrationDeadline: new Date('2026-11-22'),
      eventStatus: 'Upcoming',
      teamSize: { min: 1, max: 4 },
      tags: ['AI/ML', 'Generative AI', 'Open Source'],
      prizePool: '$5,000',
      eligibility: 'Open to everyone globally',
      officialUrl: 'https://synthhacks.dev',
      approvalStatus: 'Approved',
      submittedBy: priya._id,
    });

    // Pending hackathons for admin moderation demo
    const pendingHack1 = await Hackathon.create({
      title: 'FinTech Fusion 2026',
      organizer: 'HDFC Bank Innovation Lab',
      college: '',
      description: 'Build the next generation of financial technology. Focus areas: digital payments, credit scoring, fraud detection, and financial inclusion.',
      mode: 'Hybrid',
      location: { city: 'Mumbai', state: 'Maharashtra', venue: 'HDFC Bank HQ' },
      startDate: new Date('2027-02-01'),
      endDate: new Date('2027-02-02'),
      registrationDeadline: new Date('2027-01-20'),
      eventStatus: 'Upcoming',
      teamSize: { min: 2, max: 5 },
      tags: ['FinTech', 'AI/ML', 'Blockchain'],
      prizePool: '₹5,00,000',
      eligibility: 'Students and professionals',
      officialUrl: 'https://fintechfusion.hdfc.com',
      approvalStatus: 'Pending',
      submittedBy: rahul._id,
    });

    const pendingHack2 = await Hackathon.create({
      title: 'GreenTech Hackathon',
      organizer: 'Climate Action India',
      college: '',
      description: 'Solve the climate crisis with technology. Build tools for carbon tracking, renewable energy optimization, sustainable agriculture, and climate data visualization.',
      mode: 'Online',
      location: {},
      startDate: new Date('2027-01-20'),
      endDate: new Date('2027-01-21'),
      registrationDeadline: new Date('2027-01-15'),
      eventStatus: 'Upcoming',
      teamSize: { min: 2, max: 4 },
      tags: ['ClimaTech', 'Sustainability', 'Data Science'],
      prizePool: '₹1,00,000',
      eligibility: 'Open to all',
      officialUrl: 'https://greenteckhack.in',
      approvalStatus: 'Pending',
      submittedBy: kavya._id,
    });

    const pendingHack3 = await Hackathon.create({
      title: 'HealthHack India',
      organizer: 'Apollo Hospitals & IIT Delhi',
      college: 'IIT Delhi',
      description: 'Build the future of digital health. Tracks: Telemedicine AI, Patient Data Privacy, Drug Discovery, and Mental Health Support Systems.',
      mode: 'Offline',
      location: { city: 'Delhi', state: 'Delhi', venue: 'IIT Delhi Campus' },
      startDate: new Date('2027-03-05'),
      endDate: new Date('2027-03-06'),
      registrationDeadline: new Date('2027-02-25'),
      eventStatus: 'Upcoming',
      teamSize: { min: 2, max: 5 },
      tags: ['HealthTech', 'AI/ML', 'Privacy'],
      prizePool: '₹3,00,000',
      eligibility: 'Students from any stream',
      officialUrl: 'https://healthhack.apollo.com',
      approvalStatus: 'Pending',
      submittedBy: arjun._id,
    });

    // Set interested hackathons for priya
    await User.findByIdAndUpdate(priya._id, {
      interestedHackathons: [sih._id, synthhacks._id],
    });
    await User.findByIdAndUpdate(aarav._id, {
      interestedHackathons: [sih._id, hacknitr._id],
    });

    console.log(' Created 7 hackathons (4 approved, 3 pending)');

    // ── CREATE TEAMS ───────────────────────────────────────
    console.log(' Creating teams...');
    const neuralNinjas = await Team.create({
      name: 'Neural Ninjas',
      description: 'We are building an AI-powered crop disease detection system for Smart India Hackathon. Our solution uses computer vision and mobile-first design to help farmers identify diseases early.',
      leaderId:    aarav._id,
      hackathonId: sih._id,
      memberIds:   [aarav._id],
      requiredSkills: ['Python', 'TensorFlow', 'React Native', 'UI/UX Design', 'FastAPI'],
      openPositions: [
        { role: 'AI/ML Engineer',  skillRequired: 'Python, TensorFlow, Computer Vision', isFilled: false },
        { role: 'Mobile Dev',      skillRequired: 'React Native, Mobile UI', isFilled: false },
        { role: 'UI/UX Designer',  skillRequired: 'Figma, Mobile Design', isFilled: false },
      ],
      minSize: 3,
      maxSize: 5,
      status: 'Recruiting',
    });

    const web3Warriors = await Team.create({
      name: 'Web3 Warriors',
      description: 'Building a decentralized scholarship platform on Ethereum. Students submit proof of achievement → smart contract auto-releases funds. Eliminating corruption in scholarship distribution.',
      leaderId:    arjun._id,
      hackathonId: ethindia._id,
      memberIds:   [arjun._id, kavya._id],
      requiredSkills: ['Solidity', 'React', 'Web3.js', 'Smart Contracts'],
      openPositions: [
        { role: 'Frontend',   skillRequired: 'React, Web3.js, Ethers.js', isFilled: false },
        { role: 'Backend',    skillRequired: 'Node.js, IPFS', isFilled: false },
      ],
      minSize: 3,
      maxSize: 4,
      status: 'Recruiting',
    });

    const dataDragons = await Team.create({
      name: 'Data Dragons',
      description: 'Creating an AI mental health chatbot with mood tracking, crisis detection, and therapist matching. Using NLP and sentiment analysis on SynthHacks 2.0.',
      leaderId:    rahul._id,
      hackathonId: synthhacks._id,
      memberIds:   [rahul._id],
      requiredSkills: ['Python', 'NLP', 'React', 'Firebase'],
      openPositions: [
        { role: 'AI/ML Engineer', skillRequired: 'Python, NLP, HuggingFace', isFilled: false },
        { role: 'Frontend',       skillRequired: 'React, TailwindCSS', isFilled: false },
      ],
      minSize: 2,
      maxSize: 4,
      status: 'Recruiting',
    });

    console.log(' Created 3 teams');

    // ── CREATE CONVERSATIONS & MESSAGES ───────────────────
    console.log(' Creating conversations...');
    const teamChat = await Conversation.create({
      participantIds: [aarav._id],
      teamId:         neuralNinjas._id,
      isTeamChat:     true,
      lastMessage:    'Welcome to Neural Ninjas team chat! ',
      lastMessageAt:  new Date(),
    });

    const dmChat = await Conversation.create({
      participantIds: [aarav._id, priya._id],
      isTeamChat:     false,
      lastMessage:    'Your profile matches what we need perfectly!',
      lastMessageAt:  new Date(Date.now() - 3600000),
    });

    // Seed some messages
    await Message.insertMany([
      { conversationId: teamChat._id, senderId: aarav._id, content: 'Welcome to Neural Ninjas team chat!  Let\'s build something amazing at SIH!', readBy: [aarav._id] },
      { conversationId: teamChat._id, senderId: aarav._id, content: 'I\'ve set up the GitHub repo and project board. Check the pinned link.', readBy: [aarav._id] },
      { conversationId: dmChat._id,   senderId: aarav._id, content: 'Hi Priya! Your profile matches what we need for Neural Ninjas perfectly!', readBy: [aarav._id] },
      { conversationId: dmChat._id,   senderId: priya._id, content: 'Hi Aarav! Thanks for reaching out. I\'ve seen the SIH problem statement – it\'s right up my alley!', readBy: [priya._id] },
      { conversationId: dmChat._id,   senderId: aarav._id, content: 'Your AI/ML experience with TensorFlow is exactly what we need. Would you apply to the team?', readBy: [aarav._id] },
    ]);
    console.log(' Created conversations and messages');

    // ── CREATE APPLICATIONS ────────────────────────────────
    console.log(' Creating applications...');
    const app1 = await TeamApplication.create({
      teamId:          neuralNinjas._id,
      applicantId:     priya._id,
      positionApplied: 'AI/ML Engineer',
      message:         'I have 2 years of TensorFlow experience and have worked on crop disease detection datasets as part of my M.Tech thesis. I can contribute immediately! Python, TensorFlow, FastAPI – all checked!',
      status:          'Pending',
    });

    const app2 = await TeamApplication.create({
      teamId:          neuralNinjas._id,
      applicantId:     rahul._id,
      positionApplied: 'UI/UX Designer',
      message:         'I specialize in mobile-first UI/UX design. I can create the farmer-friendly interface for the crop disease app. I\'ll make it accessible even on low-end devices.',
      status:          'Pending',
    });

    console.log(' Created 2 pending applications for Neural Ninjas');

    // ── CREATE INVITATION ──────────────────────────────────
    console.log(' Creating invitation...');
    const invite = await Invitation.create({
      senderId:    aarav._id,
      receiverId:  priya._id,
      teamId:      neuralNinjas._id,
      roleOffered: 'AI/ML Engineer',
      message:     'Hi Priya! Your 92% match score with our team is incredible. Your TensorFlow and FastAPI skills are exactly what Neural Ninjas needs. Would love to have you on board for SIH!',
      status:      'Pending',
    });
    console.log(' Created invitation');

    // ── CREATE NOTIFICATIONS ───────────────────────────────
    console.log(' Creating notifications...');
    await Notification.insertMany([
      {
        recipientId:     aarav._id,
        type:            'NEW_APPLICATION',
        message:         'Priya Nair applied for the AI/ML Engineer position on Neural Ninjas.',
        link:            `/teams/${neuralNinjas._id}`,
        read:            false,
        relatedEntityId: app1._id,
      },
      {
        recipientId:     aarav._id,
        type:            'NEW_APPLICATION',
        message:         'Rahul Verma applied for the UI/UX Designer position on Neural Ninjas.',
        link:            `/teams/${neuralNinjas._id}`,
        read:            false,
        relatedEntityId: app2._id,
      },
      {
        recipientId:     priya._id,
        type:            'INVITATION',
        message:         'Aarav Shah invited you to join Neural Ninjas as AI/ML Engineer for Smart India Hackathon.',
        link:            `/teams/${neuralNinjas._id}`,
        read:            false,
        relatedEntityId: invite._id,
      },
    ]);
    console.log(' Created 3 notifications');

    // ── CREATE REPORTS ─────────────────────────────────────
    console.log(' Creating reports...');
    await Report.insertMany([
      {
        reporterId:       priya._id,
        targetType:       'Team',
        reportedEntityId: web3Warriors._id,
        reason:           'The team description contains misleading information about their previous hackathon wins.',
        status:           'Pending',
      },
      {
        reporterId:       rahul._id,
        targetType:       'User',
        reportedEntityId: arjun._id,
        reason:           'This user sent a spam invitation with offensive language.',
        status:           'Pending',
      },
    ]);
    console.log(' Created 2 pending reports');

    // ── PRINT SUMMARY ──────────────────────────────────────
    console.log('\n+------------------------------------------------+');
    console.log('|            HACKMATE SEED COMPLETE!             |');
    console.log('+------------------------------------------------+');
    console.log('|  DEMO CREDENTIALS FOR GRADING:                 |');
    console.log('|                                                |');
    console.log('|  ADMIN:                                        |');
    console.log('|     Email:    admin@hackmate.dev               |');
    console.log('|     Password: Admin@123                        |');
    console.log('|     Access:   Full Admin Dashboard + Analytics |');
    console.log('|                                                |');
    console.log('|  TEAM LEADER (Participant):                    |');
    console.log('|     Email:    aarav@hackmate.dev               |');
    console.log('|     Password: User@123                         |');
    console.log('|     Access:   Leads "Neural Ninjas", 2 pending |');
    console.log('|               applications to review           |');
    console.log('|                                                |');
    console.log('|  SOLO PARTICIPANT:                             |');
    console.log('|     Email:    priya@hackmate.dev               |');
    console.log('|     Password: User@123                         |');
    console.log('|     Access:   92% match with Neural Ninjas,    |');
    console.log('|               1 pending invitation             |');
    console.log('+------------------------------------------------+\n');

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seed();
