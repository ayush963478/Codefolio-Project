const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codefolio';

async function testCRUD() {
  try {
    // Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // ============ CREATE ============
    console.log('📝 CREATE: Adding test user...');
    const testUser = await User.create({
      username: 'testuser_crud_' + Date.now(),
      email: 'testcrud_' + Date.now() + '@example.com',
      passwordHash: 'hashed_password_123',
      name: 'Test User',
      bio: 'This is a test user for CRUD operations',
      avatarUrl: 'https://example.com/avatar.jpg',
      socialLinks: {
        github: 'https://github.com/testuser',
        linkedin: 'https://linkedin.com/in/testuser',
        twitter: 'https://twitter.com/testuser',
        website: 'https://testuser.com',
      },
      resumeUrl: 'https://example.com/resume.pdf',
      projects: [
        {
          title: 'Project 1',
          description: 'A test project',
          techStack: ['Node.js', 'MongoDB', 'Express'],
          repoLink: 'https://github.com/test/project1',
          liveLink: 'https://project1.example.com',
          screenshotUrl: 'https://example.com/project1.png',
        },
      ],
      skills: [
        {
          category: 'Backend',
          skills: ['Node.js', 'Express', 'MongoDB'],
        },
        {
          category: 'Frontend',
          skills: ['React', 'Vue.js', 'HTML/CSS'],
        },
      ],
      templateId: 'minimal',
      isPro: false,
      customDomain: null,
    });
    console.log('✅ User created successfully!');
    console.log('   ID:', testUser._id);
    console.log('   Username:', testUser.username);
    console.log('   Email:', testUser.email);
    console.log('   Projects:', testUser.projects.length);
    console.log('   Skills:', testUser.skills.length);
    console.log();

    // ============ READ ============
    console.log('👁️  READ: Fetching user by ID...');
    const fetchedUser = await User.findById(testUser._id);
    if (fetchedUser) {
      console.log('✅ User retrieved successfully!');
      console.log('   Username:', fetchedUser.username);
      console.log('   Email:', fetchedUser.email);
      console.log('   Bio:', fetchedUser.bio);
      console.log('   GitHub:', fetchedUser.socialLinks.github);
    } else {
      console.log('❌ User not found');
    }
    console.log();

    // Read by email
    console.log('👁️  READ: Fetching user by email...');
    const userByEmail = await User.findOne({ email: testUser.email });
    console.log('✅ User found by email:', userByEmail?.username);
    console.log();

    // ============ UPDATE ============
    console.log('✏️  UPDATE: Updating user profile...');
    const updatedUser = await User.findByIdAndUpdate(
      testUser._id,
      {
        bio: 'Updated bio - CRUD test successful!',
        isPro: true,
        customDomain: 'testuser.codefolio.dev',
        $push: {
          projects: {
            title: 'New Project Added',
            description: 'Added via CRUD test',
            techStack: ['TypeScript', 'GraphQL'],
          },
        },
      },
      { new: true }
    );
    console.log('✅ User updated successfully!');
    console.log('   Updated Bio:', updatedUser.bio);
    console.log('   isPro:', updatedUser.isPro);
    console.log('   Custom Domain:', updatedUser.customDomain);
    console.log('   Total Projects:', updatedUser.projects.length);
    console.log();

    // ============ DELETE ============
    console.log('🗑️  DELETE: Removing test user...');
    const deletedUser = await User.findByIdAndDelete(testUser._id);
    console.log('✅ User deleted successfully!');
    console.log('   Deleted User:', deletedUser.username);
    console.log();

    // Verify deletion
    console.log('👁️  VERIFY: Checking if user still exists...');
    const verifyDeleted = await User.findById(testUser._id);
    if (!verifyDeleted) {
      console.log('✅ Confirmed: User has been permanently deleted');
    } else {
      console.log('❌ Error: User still exists');
    }
    console.log();

    console.log('🎉 All CRUD operations completed successfully!');
  } catch (error) {
    console.error('❌ Error during CRUD test:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

testCRUD();
