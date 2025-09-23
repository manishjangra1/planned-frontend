// Seed Script for Adding Dummy Data to My Life, My Story Platform
// Run this script after logging in to populate test data

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

// You'll need to get the auth token after logging in
// You can get it from localStorage or from the network tab in browser dev tools
const AUTH_TOKEN = 'YOUR_AUTH_TOKEN_HERE'; // Replace with actual token after login

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

// Dummy Profile Data
const profileData = {
  personalData: {
    name: "John Michael Anderson",
    email: "amitoj@dupleit.com",
    phone: "+1 (555) 123-4567",
    dateOfBirth: "1965-03-15",
    address: "123 Memory Lane, San Francisco, CA 94102",
    bio: "A loving father, devoted husband, and passionate educator who touched countless lives throughout his journey. Born in the heart of California, I've spent my life dedicated to family, education, and community service.",
    quote: "Life is not measured by the breaths we take, but by the moments that take our breath away.",
    description: "For over 40 years, I've been blessed with an incredible journey filled with love, laughter, and learning. As a high school teacher, I've had the privilege of shaping young minds and watching them grow into remarkable individuals. My greatest joy has been my family - my wonderful wife Sarah and our three beautiful children."
  },
  profileSettings: {
    isProfilePublished: true,
    publicProfileSlug: "john-anderson-memories",
    scheduledDateTime: "2025-12-31T00:00:00Z",
    releaseType: "scheduled"
  }
};

// Dummy Media/Slideshow Data
const mediaData = [
  {
    title: "Wedding Day - June 1990",
    description: "The happiest day of my life when I married Sarah",
    contentType: "image",
    url: "https://picsum.photos/800/600?random=1",
    textContent: ""
  },
  {
    title: "Family Vacation in Hawaii 2019",
    description: "Our last family vacation together in Maui",
    contentType: "image",
    url: "https://picsum.photos/800/600?random=2",
    textContent: ""
  },
  {
    title: "First Day of Teaching - 1988",
    description: "My first day as a high school teacher at Lincoln High",
    contentType: "image",
    url: "https://picsum.photos/800/600?random=3",
    textContent: ""
  },
  {
    title: "50th Birthday Celebration",
    description: "Surrounded by family and friends on my milestone birthday",
    contentType: "image",
    url: "https://picsum.photos/800/600?random=4",
    textContent: ""
  },
  {
    title: "My Life Story",
    description: "A written account of my journey",
    contentType: "text",
    textContent: `
      Chapter 1: Early Years
      
      I was born on a sunny March morning in 1965 in San Francisco. Growing up in the vibrant neighborhoods of the city shaped who I would become. My parents, immigrants from Ireland, instilled in me the values of hard work, education, and family.
      
      Chapter 2: Finding My Calling
      
      After graduating from UC Berkeley with a degree in English Literature, I discovered my passion for teaching. There's something magical about seeing the spark of understanding in a student's eyes.
      
      Chapter 3: Love and Family
      
      Meeting Sarah at a coffee shop in 1989 changed everything. We built a beautiful life together, raising three wonderful children: Michael Jr., Emily, and David. Each brought their own special light into our world.
      
      Chapter 4: Legacy of Learning
      
      Over 35 years of teaching, I've had the privilege of educating over 5,000 students. Many have gone on to become doctors, teachers, artists, and leaders in their communities. This is my greatest professional achievement.
      
      Chapter 5: Reflections
      
      As I look back on my life, I'm filled with gratitude. The love of family, the joy of teaching, the friendships forged - these are the treasures that matter most.
    `,
    url: ""
  },
  {
    title: "Graduation Day - Emily 2015",
    description: "Proud father moment at Emily's college graduation",
    contentType: "image",
    url: "https://picsum.photos/800/600?random=5",
    textContent: ""
  }
];

// Dummy Timeline Events
const timelineEvents = [
  {
    title: "Born in San Francisco",
    date: "1965-03-15",
    description: "Started my journey in the beautiful city by the bay",
    category: "personal"
  },
  {
    title: "Graduated from UC Berkeley",
    date: "1987-05-20",
    description: "Earned my Bachelor's degree in English Literature",
    category: "education"
  },
  {
    title: "Started Teaching Career",
    date: "1988-09-01",
    description: "Began my journey as an educator at Lincoln High School",
    category: "career"
  },
  {
    title: "Married Sarah",
    date: "1990-06-15",
    description: "United in marriage with my soulmate and best friend",
    category: "personal"
  },
  {
    title: "Michael Jr. was born",
    date: "1992-02-10",
    description: "Welcomed our first child into the world",
    category: "family"
  },
  {
    title: "Emily was born",
    date: "1994-07-22",
    description: "Our family grew with the arrival of our daughter",
    category: "family"
  },
  {
    title: "David was born",
    date: "1997-11-30",
    description: "Completed our family with the birth of our youngest",
    category: "family"
  },
  {
    title: "Received Teacher of the Year Award",
    date: "2005-05-15",
    description: "Honored by the district for excellence in education",
    category: "achievement"
  },
  {
    title: "25 Years of Teaching",
    date: "2013-09-01",
    description: "Celebrated quarter-century milestone in education",
    category: "career"
  },
  {
    title: "Emily's College Graduation",
    date: "2015-05-20",
    description: "Proud moment watching our daughter graduate from Stanford",
    category: "family"
  },
  {
    title: "European Family Trip",
    date: "2018-07-01",
    description: "Three weeks exploring Europe with the entire family",
    category: "travel"
  },
  {
    title: "Michael Jr.'s Wedding",
    date: "2020-10-10",
    description: "Celebrated as our eldest son started his own family",
    category: "family"
  }
];

// Dummy Obituary Data
const obituaryData = {
  booklet: {
    type: "booklet",
    title: "Celebrating the Life of John Michael Anderson",
    content: {
      coverTitle: "In Loving Memory",
      dates: "March 15, 1965 - Forever in Our Hearts",
      mainContent: `
        John Michael Anderson lived a life defined by love, learning, and laughter. As a devoted husband to Sarah, loving father to Michael Jr., Emily, and David, and inspiring teacher to thousands of students, John's impact will be felt for generations to come.

        Born in San Francisco to Irish immigrant parents, John learned early the values of hard work and dedication. These principles guided him through his education at UC Berkeley and into his 35-year career as a high school English teacher.

        John had a gift for seeing the potential in everyone he met. In the classroom, he transformed Shakespeare from dusty old texts into living, breathing stories that resonated with teenagers. Outside of school, he coached debate team, directed school plays, and mentored countless students through difficult times.

        At home, John was the cornerstone of his family. He never missed a soccer game, dance recital, or science fair. Sunday dinners at the Anderson house were legendary, filled with John's terrible dad jokes, spirited debates about literature, and enough love to fill every heart at the table.

        John's passions extended beyond family and teaching. He was an avid reader who could often be found in his favorite armchair with a book and a cup of tea. He loved hiking in the California redwoods, believed deeply in community service, and volunteered regularly at the local literacy center.

        In his final years, John faced his illness with the same grace and humor that characterized his entire life. He continued teaching until just months before his passing, insisting that "the kids need me, and I need them."

        John is survived by his beloved wife Sarah; children Michael Jr. (Jennifer), Emily, and David; grandchildren Emma and James; sister Margaret; and thousands of students whose lives he touched.

        A celebration of life will be held at Lincoln High School auditorium, where John directed so many memorable productions. In lieu of flowers, the family requests donations to the John Anderson Memorial Scholarship Fund for aspiring teachers.

        "To teach is to touch a life forever" - this was John's favorite quote, and it perfectly captures the legacy he leaves behind.
      `,
      photos: ["photo1.jpg", "photo2.jpg", "photo3.jpg"],
      favoriteQuotes: [
        "Life is not measured by the breaths we take, but by the moments that take our breath away.",
        "Education is not the filling of a pail, but the lighting of a fire. - W.B. Yeats",
        "The best teachers teach from the heart, not from the book."
      ]
    }
  },
  video: {
    type: "video",
    title: "John's Video Message",
    videoUrl: "https://example.com/memorial-video.mp4",
    transcript: "My dear family and friends, if you're watching this, it means my journey has come to an end..."
  },
  voice: {
    type: "audio",
    title: "John's Final Message",
    audioUrl: "https://example.com/memorial-audio.mp3",
    transcript: "This is my voice, sharing one last story with all of you..."
  }
};

// Dummy Trusted Contacts
const trustedContacts = [
  {
    name: "Sarah Anderson",
    email: "sarah.anderson@email.com",
    phone: "+1 (555) 234-5678",
    relationship: "Wife",
    permissions: ["full_access", "can_trigger_release", "can_edit"],
    message: "Sarah, my love, you have been my everything. Please share our story when the time is right."
  },
  {
    name: "Michael Anderson Jr.",
    email: "michael.jr@email.com",
    phone: "+1 (555) 345-6789",
    relationship: "Son",
    permissions: ["view_access", "can_trigger_release"],
    message: "Michael, take care of your mother and siblings. You're the man of the family now."
  },
  {
    name: "Emily Anderson",
    email: "emily.anderson@email.com",
    phone: "+1 (555) 456-7890",
    relationship: "Daughter",
    permissions: ["view_access", "can_trigger_release"],
    message: "Emily, my brilliant daughter, continue to shine your light on the world."
  },
  {
    name: "David Anderson",
    email: "david.anderson@email.com",
    phone: "+1 (555) 567-8901",
    relationship: "Son",
    permissions: ["view_access"],
    message: "David, never lose your sense of wonder and adventure."
  }
];

// Dummy Support Tickets
const supportTickets = [
  {
    subject: "How to add video content?",
    message: "I'm trying to upload a video message for my family. Can you guide me through the process?",
    category: "technical",
    priority: "medium",
    status: "resolved"
  },
  {
    subject: "Upgrading my plan",
    message: "I'd like to upgrade to a plan that allows more storage for photos and videos.",
    category: "billing",
    priority: "low",
    status: "open"
  },
  {
    subject: "Privacy settings question",
    message: "How can I ensure my profile remains private until the scheduled release date?",
    category: "privacy",
    priority: "high",
    status: "resolved"
  }
];

// Function to add all dummy data
async function seedAllData() {
  console.log('Starting to seed dummy data...');
  
  try {
    // 1. Update Profile
    console.log('Updating profile...');
    await fetch(`${API_BASE_URL}/user/update-personal-data`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(profileData.personalData)
    });
    
    // 2. Add Media/Slideshow items
    console.log('Adding media items...');
    for (const media of mediaData) {
      await fetch(`${API_BASE_URL}/content`, {
        method: 'POST',
        headers,
        body: JSON.stringify(media)
      });
    }
    
    // 3. Add Timeline Events
    console.log('Adding timeline events...');
    for (const event of timelineEvents) {
      await fetch(`${API_BASE_URL}/timeline`, {
        method: 'POST',
        headers,
        body: JSON.stringify(event)
      });
    }
    
    // 4. Create Obituaries
    console.log('Creating obituaries...');
    await fetch(`${API_BASE_URL}/obituaries`, {
      method: 'POST',
      headers,
      body: JSON.stringify(obituaryData.booklet)
    });
    
    // 5. Add Trusted Contacts
    console.log('Adding trusted contacts...');
    for (const contact of trustedContacts) {
      await fetch(`${API_BASE_URL}/trusted-contacts`, {
        method: 'POST',
        headers,
        body: JSON.stringify(contact)
      });
    }
    
    // 6. Create Support Tickets
    console.log('Creating support tickets...');
    for (const ticket of supportTickets) {
      await fetch(`${API_BASE_URL}/support/tickets`, {
        method: 'POST',
        headers,
        body: JSON.stringify(ticket)
      });
    }
    
    console.log('✅ All dummy data has been successfully added!');
    console.log('You can now view the full profile with all sections populated.');
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
}

// Instructions for use:
console.log(`
===========================================
HOW TO USE THIS SEED SCRIPT:
===========================================

1. First, log in to the application with:
   Email: amitoj@dupleit.com
   Password: Install@323

2. Open browser Developer Tools (F12)

3. Go to the Network tab and find any API request

4. Copy the Authorization token from the request headers

5. Replace 'YOUR_AUTH_TOKEN_HERE' in this script with the actual token

6. In the browser console, copy and paste this entire script

7. Run: seedAllData()

8. Wait for all data to be added (about 30 seconds)

9. Refresh the page to see all the dummy data

===========================================
`);

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.seedAllData = seedAllData;
}