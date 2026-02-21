
-- Seed 100 templates per category (7 categories = 700 templates)
-- Using Unsplash source for themed thumbnails

DO $$
DECLARE
  cat TEXT;
  cats TEXT[] := ARRAY['business', 'education', 'entertainment', 'fitness', 'lifestyle', 'motivation', 'tech'];
  formats TEXT[] := ARRAY['9:16', '9:16', '9:16', '1:1', '1:1', '16:9'];
  styles TEXT[] := ARRAY['cinematic', 'minimal', 'bold', 'cartoon', 'realistic'];
  content_types TEXT[] := ARRAY['image', 'image', 'image', 'video', 'video'];
  
  -- Template name pools per category
  biz_names TEXT[] := ARRAY['Corporate Overview','Startup Pitch','Product Launch','Brand Story','Sales Deck','Team Intro','Quarterly Report','Case Study','Client Testimonial','Business Tips','Market Analysis','Growth Strategy','Company Culture','Revenue Highlight','Partnership Announcement','CEO Message','Investor Update','Service Showcase','Industry Trends','Success Metrics','Customer Journey','Brand Values','Office Tour','Employee Spotlight','Annual Review','Business Goals','Networking Tips','Elevator Pitch','Value Proposition','Mission Statement','Strategic Plan','Board Meeting','Profit & Loss','Innovation Lab','Corporate Event','Trade Show','B2B Solution','SaaS Demo','Workflow Automation','Digital Transformation','Leadership Talk','Mentorship Program','Supply Chain','Operations Flow','Market Entry','Competitive Edge','Risk Management','Financial Forecast','Talent Acquisition','Onboarding Guide','HR Policy','Benefits Overview','Compliance Training','Sales Funnel','Lead Generation','Email Campaign','CRM Overview','KPI Dashboard','OKR Tracker','Budget Planning','Cost Analysis','ROI Calculator','Vendor Management','Contract Summary','Meeting Agenda','Project Timeline','Milestone Tracker','Sprint Review','Agile Workflow','Remote Work Tips','Hybrid Office','Collaboration Tools','Productivity Hacks','Time Management','Decision Matrix','SWOT Analysis','Gap Analysis','Benchmarking','Quality Assurance','Process Improvement','Change Management','Crisis Communication','PR Strategy','Media Kit','Press Release','Brand Guidelines','Logo Reveal','Tagline Animation','Color Palette','Typography Guide','Design System','UI Showcase','UX Review','Accessibility','Performance Report','Analytics Deep Dive','Data Visualization','Metrics Dashboard','Growth Hacking','Conversion Optimization'];
  
  edu_names TEXT[] := ARRAY['Online Course','Tutorial Series','Study Guide','Lecture Notes','Quiz Template','Flashcard Set','Homework Help','Science Experiment','Math Formula','History Timeline','Language Lesson','Book Summary','Research Paper','Essay Template','Presentation Slides','Lab Report','Field Trip','Library Tour','Student Portfolio','Grade Tracker','Attendance Sheet','Class Schedule','Syllabus Design','Lesson Plan','Learning Path','Skill Assessment','Certificate Design','Diploma Template','Graduation Invite','Alumni Network','Study Group','Peer Review','Discussion Forum','Virtual Classroom','E-Learning Module','MOOC Preview','Workshop Agenda','Seminar Invite','Conference Talk','Keynote Speech','Panel Discussion','Debate Template','Critical Thinking','Problem Solving','Creative Writing','Poetry Collection','Art History','Music Theory','Drama Script','Dance Tutorial','Physical Education','Health Class','Nutrition Guide','First Aid','Environmental Science','Climate Change','Space Exploration','Robotics Club','Coding Bootcamp','Web Dev Course','App Design','Data Science','Machine Learning','AI Ethics','Cybersecurity','Cloud Computing','Blockchain Basics','IoT Workshop','3D Printing','Digital Art','Photography','Film Making','Journalism','Public Speaking','Leadership Training','Team Building','Community Service','Volunteering','Fundraiser','School Event','Sports Day','Science Fair','Art Exhibition','Talent Show','Cultural Festival','Parent Meeting','Report Card','Progress Report','Counseling Tips','Career Guidance','College Prep','Scholarship Guide','Application Essay','Interview Tips','Resume Workshop','Internship Guide','Job Board','Networking Event','Professional Development','Continuing Education','Mentorship Program'];
  
  ent_names TEXT[] := ARRAY['Movie Trailer','Music Video','Comedy Skit','Dance Challenge','Gaming Stream','Podcast Intro','Vlog Opener','Behind The Scenes','Bloopers Reel','Fan Edit','Reaction Video','Unboxing','Haul Video','ASMR Content','Mukbang','Travel Vlog','Food Review','Concert Clip','Festival Recap','Award Show','Red Carpet','Celebrity Interview','Stand-Up Set','Improv Scene','Magic Trick','Talent Show','Karaoke Night','DJ Set','Live Performance','Album Release','Single Drop','Playlist Cover','Lyrics Video','Visualizer','Remix Preview','Mashup Mix','Sound Design','Foley Art','Voice Acting','Animation Short','Cartoon Episode','Anime Edit','Cosplay Showcase','Comic Strip','Graphic Novel','Fan Fiction','Book Trailer','Story Time','Character Design','World Building','Game Review','Walkthrough','Speedrun','Esports Highlight','Tournament Bracket','Mod Showcase','Indie Game','Board Game Night','Puzzle Challenge','Trivia Quiz','Brain Teaser','Riddle Time','Mystery Story','Horror Short','Thriller Scene','Sci-Fi Concept','Fantasy World','Superhero Edit','Action Sequence','Chase Scene','Fight Choreography','Stunt Reel','VFX Breakdown','CGI Demo','Motion Graphics','Title Sequence','Credits Roll','Intro Animation','Outro Card','Channel Branding','Merch Drop','Fan Art','Meme Template','Viral Challenge','Trend Recap','Top 10 List','Tier Ranking','Hot Take','Debate Topic','Commentary','Analysis Video','Theory Crafting','Easter Egg Hunt','Throwback','Nostalgia Trip','Anniversary Special','Holiday Special','Season Finale','Series Premiere','Crossover Event'];
  
  fit_names TEXT[] := ARRAY['HIIT Workout','Yoga Flow','Pilates Session','Strength Training','Cardio Blast','Core Workout','Leg Day','Upper Body','Full Body','Stretching','Warm Up','Cool Down','Morning Routine','Evening Routine','5 Min Abs','10 Min Arms','15 Min Legs','20 Min Full Body','30 Min Burn','45 Min Session','1 Hour Class','Beginner Guide','Intermediate Level','Advanced Training','Pro Workout','Home Gym','Outdoor Exercise','Park Workout','Beach Body','Pool Exercises','Running Tips','Sprint Drills','Marathon Prep','Cycling Route','Swimming Laps','Rowing Machine','Elliptical','Treadmill Run','Stair Climber','Jump Rope','Boxing Basics','Kickboxing','Martial Arts','Self Defense','Meditation','Breathing Exercise','Mindfulness','Stress Relief','Sleep Better','Recovery Day','Foam Rolling','Mobility Work','Balance Training','Flexibility','Agility Drills','Speed Training','Power Moves','Plyometrics','Calisthenics','Bodyweight','Resistance Band','Dumbbell Set','Barbell Workout','Kettlebell','Medicine Ball','TRX Training','Battle Ropes','Sandbag Workout','Tire Flip','Sled Push','CrossFit WOD','Functional Fitness','Sport Specific','Soccer Training','Basketball Drills','Tennis Practice','Golf Swing','Surfing Tips','Climbing Prep','Hiking Guide','Meal Prep','Protein Shake','Pre-Workout','Post-Workout','Hydration Tips','Supplement Guide','Macro Counting','Calorie Tracker','Weight Loss','Muscle Gain','Body Recomp','Transformation','Progress Photos','Before After','Challenge Day 1','Challenge Day 30','Personal Record','Goal Setting','Motivation Boost','Accountability','Training Plan','Weekly Schedule'];
  
  life_names TEXT[] := ARRAY['Morning Routine','Evening Ritual','Self Care Sunday','Skincare Routine','Makeup Tutorial','Hair Styling','Fashion Lookbook','OOTD Outfit','Capsule Wardrobe','Closet Tour','Room Makeover','Home Decor','DIY Project','Craft Tutorial','Sewing Pattern','Knitting Guide','Painting Class','Drawing Lesson','Calligraphy','Journaling','Bullet Journal','Planner Setup','Organization Tips','Decluttering','Minimalism','Sustainable Living','Zero Waste','Thrift Haul','Vintage Finds','Antique Shop','Flea Market','Farmers Market','Grocery Haul','Meal Planning','Recipe Card','Cooking Tutorial','Baking Recipe','Kitchen Tips','Coffee Art','Tea Ceremony','Cocktail Recipe','Smoothie Bowl','Healthy Eating','Comfort Food','Date Night','Family Dinner','Party Planning','Event Decor','Gift Wrapping','Holiday Crafts','Birthday Ideas','Anniversary Plan','Wedding Inspo','Baby Shower','Gender Reveal','Pet Care','Dog Training','Cat Life','Aquarium Setup','Plant Care','Garden Tour','Balcony Garden','Indoor Plants','Flower Arrangement','Terrarium','Succulent Care','Herb Garden','Vegetable Plot','Composting','Bird Watching','Nature Walk','Beach Day','Mountain Hike','Camping Trip','Road Trip','City Guide','Travel Packing','Budget Travel','Luxury Stay','Airbnb Tour','Hotel Review','Restaurant Guide','Street Food','Food Festival','Wine Tasting','Cheese Board','Charcuterie','Picnic Setup','Brunch Ideas','Afternoon Tea','Book Club','Movie Night','Board Games','Puzzle Time','Photography Tips','Phone Setup','Desk Tour','Work From Home','Productivity','Life Hacks','Budget Tips','Savings Challenge'];
  
  mot_names TEXT[] := ARRAY['Rise & Grind','Dream Big','Never Give Up','Stay Focused','Keep Going','You Got This','Believe','Be Fearless','Own Your Day','Chase Dreams','Embrace Change','Stay Strong','Think Positive','Be Grateful','Level Up','No Excuses','Push Harder','Stay Hungry','Be Bold','Make It Happen','Start Today','Keep Moving','Stay Consistent','Trust The Process','Patience Pays','Hard Work Wins','Be Unstoppable','Find Your Why','Set Goals','Take Action','Be Disciplined','Stay Committed','Overcome Fear','Break Limits','Defy Odds','Be Resilient','Stand Tall','Face Challenges','Grow Daily','Learn Always','Be Curious','Ask Questions','Seek Knowledge','Read More','Write Daily','Practice Daily','Master Skills','Be Creative','Innovate','Lead By Example','Inspire Others','Lift People Up','Be Kind','Show Compassion','Spread Love','Be Authentic','Stay True','Know Your Worth','Self Love','Inner Peace','Mental Health','Emotional Strength','Physical Health','Spiritual Growth','Work Life Balance','Family First','Friendship Goals','Community Impact','Give Back','Volunteer Spirit','Be The Change','Environmental Action','Social Justice','Equal Rights','Diversity','Inclusion','Empowerment','Women Power','Youth Voice','Elder Wisdom','Cultural Pride','Heritage','Traditions','Legacy','Purpose Driven','Mission Focused','Vision Board','Manifestation','Affirmations','Mindset Shift','Growth Mindset','Fixed No More','Abundance','Prosperity','Success Story','Failure Lesson','Comeback Story','Underdog Win','Champion Mindset','Victory Lap','Celebration','Gratitude Journal'];
  
  tech_names TEXT[] := ARRAY['AI Overview','Machine Learning','Deep Learning','Neural Network','GPT Demo','ChatBot Design','Voice Assistant','Computer Vision','NLP Basics','Data Pipeline','Cloud Architecture','AWS Setup','Azure Guide','GCP Tutorial','Docker Container','Kubernetes','Microservices','API Design','REST vs GraphQL','WebSocket','React Tutorial','Vue.js Guide','Angular Basics','Svelte Intro','Next.js App','Node.js Server','Python Script','JavaScript Tips','TypeScript Guide','Rust Overview','Go Lang','Swift Code','Kotlin App','Flutter Widget','React Native','iOS Design','Android Dev','Web3 Basics','Blockchain','Smart Contract','NFT Guide','DeFi Overview','Crypto Trading','Metaverse','VR Experience','AR Filter','Mixed Reality','IoT Device','Raspberry Pi','Arduino Project','3D Printing','Drone Tech','Robotics','Autonomous Car','EV Battery','Solar Panel','Wind Energy','Green Tech','Clean Code','Code Review','Git Workflow','CI/CD Pipeline','DevOps','SRE Practices','Monitoring','Logging','Alert System','Incident Response','Security Audit','Pen Testing','Bug Bounty','Encryption','Auth Flow','OAuth Setup','JWT Token','SSO Guide','MFA Setup','Firewall','VPN Config','Network Design','Load Balancer','CDN Setup','DNS Config','SSL Certificate','Database Design','SQL Query','NoSQL Guide','Redis Cache','Elasticsearch','Kafka Stream','RabbitMQ','GraphDB','Data Warehouse','ETL Process','BI Dashboard','Analytics','A/B Testing','Feature Flag','Performance','Accessibility','SEO Technical','PWA Guide','WebAssembly'];

  -- Unsplash collection keywords per category
  biz_keywords TEXT[] := ARRAY['business','office','corporate','meeting','strategy','startup','finance','marketing','team','presentation','workspace','laptop','handshake','conference','networking'];
  edu_keywords TEXT[] := ARRAY['education','classroom','library','study','learning','books','university','school','teaching','laboratory','science','research','student','lecture','knowledge'];
  ent_keywords TEXT[] := ARRAY['entertainment','music','concert','gaming','movie','comedy','performance','festival','theater','dance','party','fun','celebration','show','cinema'];
  fit_keywords TEXT[] := ARRAY['fitness','workout','gym','yoga','running','exercise','training','health','sport','muscle','cardio','weights','stretching','athlete','wellness'];
  life_keywords TEXT[] := ARRAY['lifestyle','home','cooking','fashion','travel','nature','garden','coffee','food','decor','minimal','cozy','morning','sunset','aesthetic'];
  mot_keywords TEXT[] := ARRAY['motivation','sunrise','mountain','ocean','nature','sky','landscape','forest','desert','waterfall','cliff','horizon','path','light','clouds'];
  tech_keywords TEXT[] := ARRAY['technology','code','computer','programming','circuit','robot','digital','network','server','data','cyber','futuristic','innovation','electronics','software'];

  names TEXT[];
  keywords TEXT[];
  i INT;
  tname TEXT;
  fmt TEXT;
  stl TEXT;
  ctype TEXT;
  kw TEXT;
  thumb TEXT;
  is_feat BOOLEAN;
  is_prem BOOLEAN;
  tags_arr TEXT[];
BEGIN
  FOREACH cat IN ARRAY cats LOOP
    -- Select name/keyword arrays for category
    CASE cat
      WHEN 'business' THEN names := biz_names; keywords := biz_keywords;
      WHEN 'education' THEN names := edu_names; keywords := edu_keywords;
      WHEN 'entertainment' THEN names := ent_names; keywords := ent_keywords;
      WHEN 'fitness' THEN names := fit_names; keywords := fit_keywords;
      WHEN 'lifestyle' THEN names := life_names; keywords := life_keywords;
      WHEN 'motivation' THEN names := mot_names; keywords := mot_keywords;
      WHEN 'tech' THEN names := tech_names; keywords := tech_keywords;
    END CASE;

    FOR i IN 1..100 LOOP
      tname := names[i];
      fmt := formats[1 + (i % array_length(formats, 1))];
      stl := styles[1 + (i % array_length(styles, 1))];
      ctype := content_types[1 + (i % array_length(content_types, 1))];
      kw := keywords[1 + (i % array_length(keywords, 1))];
      is_feat := (i <= 5);
      is_prem := (i % 7 = 0);
      tags_arr := ARRAY[cat, stl, fmt];
      
      -- Use Unsplash source URL with keyword + unique sig
      thumb := 'https://images.unsplash.com/photo-' || 
               (1500000000000 + (i * 1000) + (array_position(cats, cat) * 100000))::text ||
               '-' || md5(cat || i::text) ||
               '?w=400&h=600&fit=crop&q=80';

      -- Use picsum for reliable thumbnails
      thumb := 'https://picsum.photos/seed/' || cat || i::text || '/400/600';

      INSERT INTO templates (
        name, description, category, format, content_type, style,
        thumbnail_url, is_featured, is_premium, usage_count, tags,
        layout_data, placeholders
      ) VALUES (
        tname,
        'Professional ' || lower(tname) || ' template for ' || cat || ' content. ' || stl || ' style in ' || fmt || ' format.',
        cat,
        fmt,
        ctype,
        stl,
        thumb,
        is_feat,
        is_prem,
        floor(random() * 500 + 10)::int,
        tags_arr,
        '{}'::jsonb,
        '[]'::jsonb
      );
    END LOOP;
  END LOOP;
END $$;
