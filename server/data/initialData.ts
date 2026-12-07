import { PortfolioData } from '../../src/types/portfolio';

export const initialPortfolioData: PortfolioData = {
  profile: {
    name: 'Tony Joy',
    titles: [
      'Full Stack Developer',
      'AI/ML Engineer',
      'Python Specialist',
      'React & Node Developer'
    ],
    bio: 'AI/ML enthusiast with strong foundations in Python, machine learning, deep learning, and AWS cloud infrastructure. I build practical, intelligent systems spanning emotion detection, speech analysis, and full-stack web applications.',
    location: 'Kanjirappally, Kerala, India',
    email: 'tonyjoyjp@gmail.com',
    github: 'https://github.com/tonyjoy0303',
    linkedin: 'https://linkedin.com/in/tony-joy-0303',
    phone: '+91 9747981140',
    avatar: '/api/media/photo.jpeg',
    resumeUrl: '/api/resume/pdf',
    stats: {
      projectsCount: 6,
      internshipsCount: 3,
      certificationsCount: 4,
      cgpa: '8.01'
    }
  },
  skillCategories: [
    {
      id: 'frontend',
      category: 'Frontend Stack',
      skills: ['React.js', 'HTML', 'CSS', 'JavaScript', 'Tailwind CSS'],
      icon: 'Layout'
    },
    {
      id: 'backend',
      category: 'Backend Stack',
      skills: ['Python', 'Node.js', 'Django', 'REST APIs', 'SQL', 'MongoDB'],
      icon: 'Database'
    },
    {
      id: 'cloud',
      category: 'Cloud & DevOps',
      skills: ['AWS EC2', 'AWS S3', 'AWS Lambda', 'AWS Lightsail', 'IAM User'],
      icon: 'Cloud'
    },
    {
      id: 'tools',
      category: 'Tools & AI/ML',
      skills: ['Git', 'NumPy', 'Pandas', 'OpenCV', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'NLP Basics'],
      icon: 'Wrench'
    }
  ],
  services: [
    {
      id: 'service-1',
      title: 'AI-Powered Web Apps',
      desc: 'Building web applications that combine practical AI models with user-friendly interfaces and production-ready workflows.',
      icon: 'Globe'
    },
    {
      id: 'service-2',
      title: 'Data Preprocessing',
      desc: 'Preparing image, audio, and tabular data pipelines for reliable model training and accurate inference outcomes.',
      icon: 'Layout'
    },
    {
      id: 'service-3',
      title: 'Model Integration',
      desc: 'Integrating machine learning models into full-stack systems using APIs and modular backend services.',
      icon: 'Server'
    },
    {
      id: 'service-4',
      title: 'Rapid Prototyping',
      desc: 'Turning ideas into working MVPs quickly with Python, React, and modern full-stack development practices.',
      icon: 'Rocket'
    }
  ],
  projects: [
    {
      id: 'proj-actory',
      title: 'Actory - Online Film Audition Platform',
      desc: 'Built actor profiles, audition uploads, and casting workflows with AI-powered emotion detection and speech analysis for performance evaluation.',
      tags: ['Python', 'TensorFlow', 'PyTorch', 'OpenCV', 'React.js', 'Node.js'],
      image: '/api/media/actory.webp',
      github: 'https://github.com/tonyjoy0303/Actory',
      live: 'https://actory-1ci4.onrender.com/',
      featured: true
    },
    {
      id: 'proj-fuelswift',
      title: 'FuelSwift - On-Demand Fuel Delivery Platform',
      desc: 'Developed a web platform for online fuel ordering, tracking deliveries, and managing customer and provider operations through an admin dashboard.',
      tags: ['Python', 'Django', 'HTML', 'CSS', 'SQL'],
      image: '/api/media/fuel delivery.webp',
      github: '',
      live: '',
      featured: true
    },
    {
      id: 'proj-gobus',
      title: 'GoBus - Smart Bus Booking Platform',
      desc: 'Implemented bus search, ticket booking, reservation management, and real-time seat availability with an admin panel for operations control.',
      tags: ['PHP', 'HTML', 'CSS', 'SQL'],
      image: '/api/media/bus booking.webp',
      github: 'https://github.com/tonyjoy0303/GoBus',
      live: '',
      featured: false
    },
    {
      id: 'proj-iot-delivery',
      title: 'IoT Based Smart Delivery Notifier',
      desc: 'Created a real-time delivery monitoring system with status updates and notifications using web technologies, Arduino components, and backend services.',
      tags: ['HTML', 'CSS', 'JavaScript', 'Arduino', 'Backend Service'],
      image: '/api/media/delivery.webp',
      github: 'https://github.com/tonyjoy0303/delivery-notifier',
      live: '',
      featured: false
    },
    {
      id: 'proj-todo',
      title: 'To-Do List Mobile Application',
      desc: 'Built an Android to-do list mobile app for task tracking and productivity using native UI layouts and Kotlin-based app logic.',
      tags: ['Kotlin', 'XML', 'Android'],
      image: '/api/media/todoo.webp',
      github: 'https://github.com/tonyjoy0303/To-Do-List-App',
      live: '',
      featured: false
    },
    {
      id: 'proj-virtual-lib',
      title: 'Virtual Library',
      desc: 'Developed a digital library platform with the MERN stack for browsing, managing, and organizing book collections through a modern web interface.',
      tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
      image: '/api/media/virtual library.jpg',
      github: 'https://github.com/tonyjoy0303/virtual-library',
      live: '',
      featured: true
    }
  ],
  experiences: [
    {
      id: 'exp-incial',
      period: '02/2026 - 04/2026',
      title: 'Full Stack Developer Intern',
      org: 'Incial - Kanjirappally',
      points: [
        'Built and deployed dynamic, scalable web applications for client and internal projects using modern technologies including Next.js.',
        'Actively participated in client interactions, requirement analysis, and solution planning.'
      ],
      tags: ['Next.js', 'Full Stack', 'Client Communication']
    },
    {
      id: 'exp-zoople',
      period: '01/04/2025 - 30/04/2025',
      title: 'React.js Intern',
      org: 'Zoople Technologies, Kochi - Kochi, India',
      points: [
        'Contributed to front-end development with React.js and integrated backend APIs using Node.js and Express.js.',
        'Gained practical full-stack collaboration experience through Git-based teamwork.'
      ],
      tags: ['React.js', 'Node.js', 'Express.js', 'Git']
    },
    {
      id: 'exp-luminar',
      period: '14/07/2023 - 30/04/2024',
      title: 'Python Django Intern',
      org: 'Luminar Technolab - Kochi, India',
      points: [
        'Completed a 9-month internship as a full-stack developer specializing in Python and Django.',
        'Worked with HTML, CSS, JavaScript, and SQL across the complete software development lifecycle.'
      ],
      tags: ['Python', 'Django', 'JavaScript', 'SQL']
    }
  ],
  education: [
    {
      id: 'edu-mca',
      degree: 'Master of Computer Applications (MCA)',
      institution: 'Amal Jyothi College of Engineering (Autonomous)',
      period: '28/08/2024 - 03/03/2026',
      score: 'CGPA: 8.01',
      desc: 'Focused on Machine Learning, Artificial Intelligence, data structures, and statistics with active participation in hands-on technical symposiums.',
      highlights: ['Current CGPA: 8.01', 'AI/ML Track', 'Autonomous Curriculum']
    },
    {
      id: 'edu-bca',
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Mar Augusthinose College',
      period: '01/06/2020 - 31/03/2023',
      score: 'CGPA: 7.27',
      desc: 'Covered core computer science domains, programming tools, algorithmic logic, and software development foundations.',
      highlights: ['CGPA: 7.27', 'Core CS Track']
    }
  ],
  certifications: [
    {
      id: 'cert-python',
      title: 'Python Django Full Stack Developer',
      level: 'Luminar Technolabs (A+ Grade)',
      icon: 'Cloud'
    },
    {
      id: 'cert-ai',
      title: 'Introduction to Artificial Intelligence',
      level: 'Infosys Springboard',
      icon: 'Globe'
    },
    {
      id: 'cert-dl',
      title: 'Introduction to Deep Learning',
      level: 'Infosys Springboard',
      icon: 'Server'
    },
    {
      id: 'cert-nlp',
      title: 'Introduction to Natural Language Processing',
      level: 'Infosys Springboard',
      icon: 'Terminal'
    }
  ],
  coursework: [
    {
      id: 'coursework-core',
      title: 'Core Technical Domains',
      items: ['Machine Learning', 'Artificial Intelligence', 'Data Structures', 'Probability & Statistics']
    },
    {
      id: 'coursework-infra',
      title: 'Modern Infrastructure',
      items: ['Programming Languages & Tools', 'Core Computer Science', 'Development Workflows']
    }
  ],
  messages: [
    {
      id: 'msg-welcome',
      name: 'Welcome Inquiry',
      email: 'visitor@example.com',
      message: 'Hi Tony, love the robot animation and AI projects on your portfolio! Looking forward to connecting.',
      createdAt: new Date().toISOString(),
      read: false
    }
  ]
};
