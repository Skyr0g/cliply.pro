import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  MessageSquare, 
  FileText, 
  Music, 
  Newspaper, 
  Film, 
  UserCircle,
  Sparkles,
  ChevronDown,
  Heart,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type VideoCategory = 
  | 'prompt-to-video' 
  | 'script-to-video' 
  | 'music-to-video' 
  | 'article-to-video' 
  | 'audio-video-to-video' 
  | 'talking-avatar';

interface CategoryExample {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  prompt?: string;
  script?: string;
}

interface CategoryConfig {
  id: VideoCategory;
  name: string;
  description: string;
  icon: React.ElementType;
  examples: CategoryExample[];
  extendedExamples: CategoryExample[];
}

const generateExtendedExamples = (categoryId: string, baseExamples: CategoryExample[]): CategoryExample[] => {
  const extendedPrompts: Record<string, { title: string; description: string; prompt?: string; script?: string }[]> = {
    'prompt-to-video': [
      { title: 'Desert Sunset', description: 'Golden dunes at dusk', prompt: 'Sweeping drone shot over Sahara desert dunes at sunset, golden light casting long shadows, peaceful atmosphere' },
      { title: 'Northern Lights', description: 'Aurora borealis dancing', prompt: 'Time-lapse of northern lights dancing over snowy mountains, vibrant greens and purples, star-filled sky' },
      { title: 'Waterfall Magic', description: 'Majestic waterfall close-up', prompt: 'Slow motion waterfall cascading down rocks, mist rising, rainbow in spray, lush green surroundings' },
      { title: 'City Rain', description: 'Neon reflections in rain', prompt: 'Rainy night in Tokyo, neon signs reflecting on wet streets, cars passing, cinematic mood' },
      { title: 'Space Journey', description: 'Flying through nebula', prompt: 'Flying through colorful nebula in space, stars twinkling, cosmic dust, epic sci-fi atmosphere' },
      { title: 'Forest Path', description: 'Magical woodland walk', prompt: 'Walking through enchanted forest, sunbeams through trees, fireflies floating, mystical atmosphere' },
      { title: 'Coral Reef', description: 'Underwater paradise', prompt: 'Swimming through vibrant coral reef, tropical fish, crystal clear water, sunlight filtering through' },
      { title: 'Cherry Blossoms', description: 'Spring in Japan', prompt: 'Cherry blossom petals falling in slow motion, traditional Japanese garden, peaceful spring day' },
      { title: 'Storm Chase', description: 'Dramatic thunderstorm', prompt: 'Dramatic thunderstorm approaching plains, lightning strikes, dark clouds, epic weather footage' },
      { title: 'Volcano Eruption', description: 'Lava flowing at night', prompt: 'Volcano erupting at night, glowing lava flowing, smoke rising, dramatic natural power' },
      { title: 'Winter Wonderland', description: 'Snowy landscape', prompt: 'Fresh snow falling on peaceful winter forest, pine trees covered in white, cozy cabin in distance' },
      { title: 'Safari Wildlife', description: 'African savanna', prompt: 'Golden hour on African savanna, elephants walking to watering hole, acacia trees silhouetted' },
      { title: 'Abstract Flow', description: 'Liquid art motion', prompt: 'Abstract liquid art, flowing colors mixing, smooth transitions, mesmerizing patterns' },
      { title: 'Futuristic City', description: 'Sci-fi metropolis', prompt: 'Flying through futuristic cyberpunk city, neon lights, flying cars, holographic advertisements' },
      { title: 'Mountain Peak', description: 'Summit at sunrise', prompt: 'Sunrise at mountain peak, clouds below, golden light on snow, epic landscape view' },
      { title: 'Autumn Colors', description: 'Fall foliage', prompt: 'Drone over autumn forest, vibrant red and orange leaves, winding river, crisp fall day' },
      { title: 'Ice Cave', description: 'Frozen wonderland', prompt: 'Walking through blue ice cave in glacier, crystal formations, natural light filtering through' },
      { title: 'Starry Night', description: 'Milky Way timelapse', prompt: 'Timelapse of Milky Way rotating over desert landscape, shooting stars, peaceful night' },
      { title: 'Tropical Storm', description: 'Palm trees in wind', prompt: 'Dramatic tropical storm, palm trees bending in wind, waves crashing, powerful nature' },
      { title: 'Ancient Ruins', description: 'Mystical temple', prompt: 'Morning mist over ancient temple ruins, jungle vines, golden sunlight, mysterious atmosphere' },
      { title: 'Flower Bloom', description: 'Time-lapse garden', prompt: 'Time-lapse of flowers blooming, colorful petals unfurling, morning dew, spring garden' },
      { title: 'Arctic Ice', description: 'Glacier landscape', prompt: 'Aerial view of arctic glaciers, blue ice, polar bears, pristine wilderness' },
      { title: 'Neon Dreams', description: 'Synthwave aesthetic', prompt: 'Retro synthwave landscape, neon grid, sunset colors, 80s aesthetic, digital art style' },
      { title: 'Canyon Flight', description: 'Grand Canyon aerial', prompt: 'Flying through Grand Canyon at golden hour, layered rock formations, dramatic shadows' },
      { title: 'Bioluminescence', description: 'Glowing ocean', prompt: 'Bioluminescent waves on beach at night, glowing blue, stars above, magical atmosphere' },
      { title: 'Zen Garden', description: 'Japanese tranquility', prompt: 'Peaceful Japanese zen garden, raked sand, stone arrangements, bamboo, meditation space' },
      { title: 'Lightning Storm', description: 'Electric sky', prompt: 'Spectacular lightning storm over city skyline, multiple strikes, dramatic sky' }
    ],
    'script-to-video': [
      { title: 'Startup Pitch', description: 'Investor presentation', script: 'We are revolutionizing the way businesses connect with customers. Our AI-powered platform increases engagement by 300 percent.' },
      { title: 'Brand Story', description: 'Company origin tale', script: 'It all started in a small garage with a big dream. Today, we serve millions of customers worldwide with our innovative solutions.' },
      { title: 'Customer Success', description: 'Testimonial style', script: 'Before using this platform, we struggled with productivity. Now our team saves 10 hours every week and delivers better results.' },
      { title: 'How It Works', description: 'Process explainer', script: 'Step one: upload your content. Step two: our AI analyzes and enhances it. Step three: download your professional result.' },
      { title: 'Vision Statement', description: 'Future-focused', script: 'Imagine a world where technology empowers everyone. Where barriers disappear and possibilities become endless. This is our vision.' },
      { title: 'Problem Solution', description: 'Pain point focus', script: 'Tired of wasting hours on manual tasks? There is a better way. Our automation tools handle the work so you can focus on what matters.' },
      { title: 'Feature Highlight', description: 'Product showcase', script: 'Introducing our newest feature: real-time collaboration. Work together seamlessly, no matter where your team is located.' },
      { title: 'Industry Insights', description: 'Thought leadership', script: 'The market is changing faster than ever. Companies that adapt will thrive. Here are three trends you need to know about.' },
      { title: 'Tutorial Intro', description: 'Learning series', script: 'Welcome to our masterclass series. In the next few minutes, you will learn techniques that took us years to perfect.' },
      { title: 'Event Promo', description: 'Conference announcement', script: 'Join us for the biggest event of the year. Three days of insights, networking, and inspiration. Early bird tickets available now.' },
      { title: 'Sustainability Story', description: 'Green initiative', script: 'We believe business can be a force for good. Our commitment to sustainability goes beyond words. Here is how we are making a difference.' },
      { title: 'Team Introduction', description: 'Meet the team', script: 'Behind every great product is an amazing team. Meet the passionate people who make our mission possible.' },
      { title: 'Case Study', description: 'Results showcase', script: 'When Company X came to us, they faced a challenge. Six months later, their revenue had grown by 150 percent. Here is their story.' },
      { title: 'Year in Review', description: 'Annual highlights', script: 'What a year it has been. From launching new products to reaching new milestones, let us celebrate our journey together.' },
      { title: 'FAQ Video', description: 'Common questions', script: 'We hear you. Here are answers to the questions we get asked most often, all in one place.' },
      { title: 'Onboarding Welcome', description: 'New user guide', script: 'Welcome aboard! We are thrilled to have you. Let me show you around and help you get started on the right foot.' },
      { title: 'Mission Statement', description: 'Purpose driven', script: 'Our mission is simple: to make professional tools accessible to everyone. No matter your background or budget.' },
      { title: 'Comparison Video', description: 'Us vs them', script: 'You have options. But here is why thousands of customers choose us over the competition every single day.' },
      { title: 'Behind Scenes', description: 'Company culture', script: 'Ever wonder what happens behind the scenes? Take a peek into our office and meet the people who make it all happen.' },
      { title: 'Announcement', description: 'Big news reveal', script: 'We have been working on something special. Today, we are excited to share our biggest announcement yet.' },
      { title: 'Thank You Video', description: 'Customer appreciation', script: 'To our amazing community: thank you. Your support and feedback make everything we do possible.' },
      { title: 'Partnership News', description: 'Collaboration reveal', script: 'Two industry leaders joining forces. Together, we will deliver experiences that neither could create alone.' },
      { title: 'Tips and Tricks', description: 'Pro advice', script: 'Want to level up your skills? Here are five insider tips that will transform the way you work.' },
      { title: 'Milestone Celebration', description: 'Achievement story', script: 'We just hit one million users! This milestone belongs to you, our incredible community.' },
      { title: 'Crisis Communication', description: 'Transparent update', script: 'We want to address the situation directly. Here is what happened, what we are doing about it, and our commitment going forward.' },
      { title: 'Recruitment Video', description: 'Join our team', script: 'Looking for your next adventure? We are hiring passionate people who want to make an impact. Join our team.' },
      { title: 'Product Update', description: 'New version launch', script: 'Version 2.0 is here. Faster, smarter, and packed with features you have been asking for. Let us explore what is new.' }
    ],
    'music-to-video': [
      { title: 'EDM Explosion', description: 'Electronic dance visuals', prompt: 'High energy EDM visuals, pulsing lights, crowd jumping, bass drops, festival atmosphere' },
      { title: 'Lo-Fi Chill', description: 'Relaxed study vibes', prompt: 'Cozy lo-fi aesthetic, rainy window, coffee steam, soft lighting, studying anime character' },
      { title: 'Hip Hop Street', description: 'Urban music video', prompt: 'Urban street style, graffiti walls, dancers, low-rider cars, golden hour city' },
      { title: 'Classical Orchestra', description: 'Symphonic elegance', prompt: 'Grand concert hall, orchestra performing, conductor directing, dramatic lighting' },
      { title: 'Jazz Club', description: 'Smoky bar atmosphere', prompt: 'Intimate jazz club, saxophone player, dim lighting, smoke, vintage aesthetic' },
      { title: 'Rock Concert', description: 'Live performance energy', prompt: 'Epic rock concert, guitar solo, pyrotechnics, crowd surfing, stadium lights' },
      { title: 'Acoustic Sunset', description: 'Peaceful guitar session', prompt: 'Acoustic guitar by campfire, sunset beach, peaceful atmosphere, golden tones' },
      { title: 'Synthwave Drive', description: 'Retro night cruise', prompt: 'Night driving on neon highway, retrowave aesthetic, city skyline, 80s vibes' },
      { title: 'World Music', description: 'Cultural fusion', prompt: 'Traditional instruments from around world, cultural dancers, colorful costumes' },
      { title: 'Piano Emotions', description: 'Dramatic keys', prompt: 'Grand piano in spotlight, emotional performance, rain on windows, moody lighting' },
      { title: 'Techno Underground', description: 'Club scene', prompt: 'Underground techno club, strobe lights, silhouettes dancing, industrial setting' },
      { title: 'Folk Festival', description: 'Outdoor celebration', prompt: 'Folk music festival, banjos and fiddles, barn dance, string lights, community' },
      { title: 'Ambient Space', description: 'Cosmic soundscape', prompt: 'Floating through space, nebulas, peaceful cosmic journey, ambient meditation' },
      { title: 'Reggae Beach', description: 'Island vibes', prompt: 'Caribbean beach party, reggae band playing, palm trees, sunset, relaxed atmosphere' },
      { title: 'Metal Mayhem', description: 'Heavy performance', prompt: 'Heavy metal concert, headbanging, fire effects, aggressive visuals, mosh pit' },
      { title: 'Soul Revival', description: 'Gospel power', prompt: 'Gospel choir performing, emotional crescendo, church setting, spiritual energy' },
      { title: 'Trap Visuals', description: 'Dark aesthetic', prompt: 'Dark trap music visuals, glitchy effects, purple and red tones, urban night' },
      { title: 'Country Roads', description: 'Americana style', prompt: 'Country music video, pickup truck, open fields, sunset, American heartland' },
      { title: 'Opera Drama', description: 'Theatrical performance', prompt: 'Opera singer on grand stage, dramatic costume, orchestra pit, chandelier' },
      { title: 'Drum and Bass', description: 'Fast paced energy', prompt: 'DnB visual journey, fast cuts, urban environments, high energy, neon lights' },
      { title: 'Indie Dreamy', description: 'Soft visuals', prompt: 'Dreamy indie aesthetic, super 8 film look, flowers, soft focus, nostalgic' },
      { title: 'Blues Night', description: 'Soulful performance', prompt: 'Blues bar, electric guitar, emotional performance, dim red lighting' },
      { title: 'K-Pop Production', description: 'Polished performance', prompt: 'K-pop style production, synchronized dancing, colorful sets, high fashion' },
      { title: 'Meditation Music', description: 'Zen visuals', prompt: 'Meditation visuals, flowing water, lotus flowers, peaceful nature, spiritual' },
      { title: 'Latin Fire', description: 'Salsa energy', prompt: 'Latin dance party, salsa dancers, tropical colors, passionate movement' },
      { title: 'Chiptune Retro', description: '8-bit gaming', prompt: '8-bit video game aesthetic, pixel art, retro gaming visuals, nostalgic' },
      { title: 'Afrobeats Party', description: 'African rhythms', prompt: 'Afrobeats celebration, vibrant colors, dancing, African patterns, joy' }
    ],
    'article-to-video': [
      { title: 'Breaking Story', description: 'Urgent news update', prompt: 'Breaking news style, red banner, serious tone, reporter setting' },
      { title: 'Health Tips', description: 'Wellness content', prompt: 'Health and wellness aesthetic, bright colors, active lifestyle, positive energy' },
      { title: 'Finance Report', description: 'Market analysis', prompt: 'Financial news style, stock charts, numbers, professional graphics' },
      { title: 'Travel Guide', description: 'Destination feature', prompt: 'Travel content style, beautiful destinations, adventure, wanderlust aesthetic' },
      { title: 'Science Discovery', description: 'Research findings', prompt: 'Science documentary style, laboratory, microscope, data visualization' },
      { title: 'Sports Highlight', description: 'Athletic achievement', prompt: 'Sports news format, action shots, stadium, competitive energy' },
      { title: 'Food Feature', description: 'Culinary story', prompt: 'Food magazine style, delicious dishes, cooking process, appetizing visuals' },
      { title: 'Fashion Trend', description: 'Style report', prompt: 'Fashion editorial style, runway looks, trendy aesthetic, high fashion' },
      { title: 'Real Estate', description: 'Property feature', prompt: 'Real estate listing style, beautiful homes, interior design, luxury' },
      { title: 'Automotive Review', description: 'Car feature', prompt: 'Automotive journalism style, car showcase, driving shots, sleek design' },
      { title: 'Entertainment News', description: 'Celebrity update', prompt: 'Entertainment news format, red carpet, celebrity style, glamour' },
      { title: 'Education Focus', description: 'Learning content', prompt: 'Educational content style, classroom, books, knowledge sharing' },
      { title: 'Environment Story', description: 'Climate coverage', prompt: 'Environmental documentary style, nature, conservation, green message' },
      { title: 'Business Profile', description: 'Company feature', prompt: 'Business journalism style, corporate office, professional, success story' },
      { title: 'Art Exhibition', description: 'Cultural review', prompt: 'Art world coverage, gallery setting, paintings, creative atmosphere' },
      { title: 'Music Review', description: 'Album coverage', prompt: 'Music journalism style, album art, artist shots, sound visualization' },
      { title: 'Gaming News', description: 'Industry update', prompt: 'Gaming news format, gameplay footage, esports, gaming culture' },
      { title: 'Parenting Tips', description: 'Family content', prompt: 'Family-friendly style, happy children, warm lighting, helpful tips' },
      { title: 'DIY Tutorial', description: 'How-to guide', prompt: 'DIY content style, step-by-step visuals, crafting, maker aesthetic' },
      { title: 'Political Analysis', description: 'Current events', prompt: 'Political news format, capitol building, serious tone, analysis graphics' },
      { title: 'Pet Feature', description: 'Animal story', prompt: 'Pet content style, cute animals, heartwarming moments, playful' },
      { title: 'Fitness Guide', description: 'Workout content', prompt: 'Fitness content style, gym setting, exercise demonstrations, motivation' },
      { title: 'Beauty Tutorial', description: 'Makeup tips', prompt: 'Beauty content aesthetic, makeup application, skincare, glamorous' },
      { title: 'History Feature', description: 'Historical content', prompt: 'Historical documentary style, archival footage, dramatic narration' },
      { title: 'Space News', description: 'Astronomy update', prompt: 'Space news format, telescopes, planets, cosmic discoveries' },
      { title: 'Legal Explainer', description: 'Law content', prompt: 'Legal content style, courtroom, documents, professional explanation' },
      { title: 'Startup Story', description: 'Entrepreneur profile', prompt: 'Startup culture aesthetic, innovation, young founders, disruption' }
    ],
    'audio-video-to-video': [
      { title: 'Interview Edit', description: 'Talking head enhancement', prompt: 'Professional interview setup, clean background, subtle graphics' },
      { title: 'Webinar Recap', description: 'Online event summary', prompt: 'Webinar recording style, speaker presentation, slide integration' },
      { title: 'Speech Highlight', description: 'Keynote moments', prompt: 'Conference keynote style, stage setting, audience reaction' },
      { title: 'Documentary Clip', description: 'Film excerpt', prompt: 'Documentary style, cinematic quality, b-roll footage integration' },
      { title: 'Tutorial Enhancement', description: 'Screen recording upgrade', prompt: 'Polished tutorial style, smooth zooms, callout graphics' },
      { title: 'Meeting Summary', description: 'Recording highlights', prompt: 'Meeting recording style, key points highlighted, professional' },
      { title: 'Lecture Recording', description: 'Educational content', prompt: 'Lecture hall style, educational graphics, student engagement' },
      { title: 'Sermon Clip', description: 'Religious content', prompt: 'Church recording style, spiritual atmosphere, congregation' },
      { title: 'Court Recording', description: 'Legal proceedings', prompt: 'Courtroom recording style, formal setting, legal graphics' },
      { title: 'Sports Commentary', description: 'Game analysis', prompt: 'Sports broadcast style, game footage, analysis graphics' },
      { title: 'Music Performance', description: 'Live recording', prompt: 'Live music recording, concert quality, stage lighting' },
      { title: 'Comedy Set', description: 'Stand-up recording', prompt: 'Comedy club recording, spotlight, audience laughter' },
      { title: 'News Archive', description: 'Historical footage', prompt: 'Archival news footage, restoration, historical context' },
      { title: 'Home Video', description: 'Personal footage', prompt: 'Home video enhancement, family moments, nostalgic feel' },
      { title: 'Surveillance Edit', description: 'Security footage', prompt: 'Security camera footage, enhanced clarity, timestamp' },
      { title: 'Drone Footage', description: 'Aerial enhancement', prompt: 'Drone footage polish, smooth stabilization, color grade' },
      { title: 'GoPro Adventure', description: 'Action camera', prompt: 'Action camera footage, adventure sports, dynamic editing' },
      { title: 'Dash Cam', description: 'Driving footage', prompt: 'Dashcam footage enhancement, road trip compilation' },
      { title: 'CCTV Analysis', description: 'Footage review', prompt: 'CCTV footage analysis, zoom enhancement, timeline' },
      { title: 'Phone Recording', description: 'Mobile video', prompt: 'Mobile phone footage upgrade, stabilization, quality boost' },
      { title: 'Zoom Recording', description: 'Video call', prompt: 'Video conference recording, multiple participants, transitions' },
      { title: 'Stream Highlight', description: 'Gaming moments', prompt: 'Streaming highlight reel, gaming moments, chat overlay' },
      { title: 'Wedding Film', description: 'Ceremony footage', prompt: 'Wedding video enhancement, romantic editing, ceremony' },
      { title: 'Baby Moments', description: 'Family memories', prompt: 'Baby video compilation, cute moments, milestone highlights' },
      { title: 'Pet Videos', description: 'Animal compilation', prompt: 'Pet video compilation, funny moments, cute animals' },
      { title: 'Travel Vlog', description: 'Trip footage', prompt: 'Travel vlog style, destination highlights, adventure' },
      { title: 'Fitness Progress', description: 'Transformation', prompt: 'Fitness transformation video, before and after, motivation' }
    ],
    'talking-avatar': [
      { title: 'CEO Message', description: 'Executive communication', prompt: 'CEO avatar, corner office background, authoritative presence' },
      { title: 'HR Representative', description: 'Employee communication', prompt: 'Friendly HR person, office setting, approachable demeanor' },
      { title: 'Sales Expert', description: 'Product pitch', prompt: 'Dynamic sales avatar, product background, persuasive energy' },
      { title: 'Doctor Avatar', description: 'Medical information', prompt: 'Medical professional, clinic setting, trustworthy appearance' },
      { title: 'Lawyer Advisor', description: 'Legal content', prompt: 'Professional lawyer avatar, law office, serious expertise' },
      { title: 'Fitness Coach', description: 'Workout guidance', prompt: 'Energetic fitness instructor, gym background, motivating' },
      { title: 'Chef Instructor', description: 'Cooking lessons', prompt: 'Chef avatar, kitchen setting, culinary expertise' },
      { title: 'News Anchor', description: 'News delivery', prompt: 'Professional news anchor, studio setting, authoritative' },
      { title: 'Tech Reviewer', description: 'Product reviews', prompt: 'Tech enthusiast avatar, gadget background, knowledgeable' },
      { title: 'Therapist Guide', description: 'Mental health', prompt: 'Calming therapist avatar, peaceful office, empathetic' },
      { title: 'Professor Lecture', description: 'Academic content', prompt: 'University professor, lecture hall, intellectual' },
      { title: 'Gaming Host', description: 'Entertainment content', prompt: 'Gaming personality, setup background, enthusiastic' },
      { title: 'Fashion Advisor', description: 'Style tips', prompt: 'Fashion expert avatar, boutique setting, stylish' },
      { title: 'Real Estate Agent', description: 'Property tours', prompt: 'Real estate professional, home background, friendly' },
      { title: 'Financial Advisor', description: 'Investment tips', prompt: 'Finance expert, office setting, trustworthy' },
      { title: 'Life Coach', description: 'Personal development', prompt: 'Inspirational coach, motivational background, positive' },
      { title: 'Customer Support', description: 'Help desk', prompt: 'Friendly support agent, helpdesk background, patient' },
      { title: 'Tour Guide', description: 'Travel content', prompt: 'Enthusiastic tour guide, landmark background, informative' },
      { title: 'Yoga Instructor', description: 'Wellness content', prompt: 'Peaceful yoga instructor, studio setting, calming' },
      { title: 'DJ Host', description: 'Music content', prompt: 'DJ personality, club background, energetic' },
      { title: 'Book Reviewer', description: 'Literary content', prompt: 'Book enthusiast, library setting, thoughtful' },
      { title: 'Sports Analyst', description: 'Game commentary', prompt: 'Sports expert, stadium background, passionate' },
      { title: 'Artist Presenter', description: 'Creative content', prompt: 'Artist avatar, studio background, creative' },
      { title: 'Scientist Explainer', description: 'Science content', prompt: 'Scientist avatar, lab setting, intelligent' },
      { title: 'Musician Host', description: 'Music education', prompt: 'Musician avatar, instrument background, talented' },
      { title: 'Comedian Host', description: 'Entertainment', prompt: 'Funny personality, comedy club, humorous' },
      { title: 'Historian Narrator', description: 'History content', prompt: 'Historian avatar, museum background, scholarly' }
    ]
  };

  const thumbnails = [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1504805572947-34fad45aed93?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1614149162883-504ce4d13909?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&h=200&fit=crop'
  ];

  const prompts = extendedPrompts[categoryId] || [];
  
  return prompts.map((item, index) => ({
    id: `${categoryId}-ext-${index}`,
    title: item.title,
    description: item.description,
    thumbnail: thumbnails[index % thumbnails.length],
    prompt: item.prompt,
    script: item.script
  }));
};

const categories: CategoryConfig[] = [
  {
    id: 'prompt-to-video',
    name: 'Prompt to Video',
    description: 'Generate video from text description',
    icon: MessageSquare,
    examples: [
      {
        id: 'ptv-1',
        title: 'Cinematic Nature',
        description: 'Drone shot over mountains at sunset',
        thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
        prompt: 'Cinematic drone shot flying over snow-capped mountains at golden hour, lens flare, epic scale, 4K quality'
      },
      {
        id: 'ptv-2',
        title: 'Urban Timelapse',
        description: 'City skyline day to night transition',
        thumbnail: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=300&h=200&fit=crop',
        prompt: 'Timelapse of city skyline transitioning from day to night, lights turning on, stars appearing, smooth motion'
      },
      {
        id: 'ptv-3',
        title: 'Ocean Waves',
        description: 'Peaceful ocean waves on sandy beach',
        thumbnail: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=300&h=200&fit=crop',
        prompt: 'Slow motion waves crashing on pristine sandy beach, crystal clear turquoise water, tropical paradise'
      }
    ],
    extendedExamples: generateExtendedExamples('prompt-to-video', [])
  },
  {
    id: 'script-to-video',
    name: 'Script to Video',
    description: 'Turn your script into a video with narration',
    icon: FileText,
    examples: [
      {
        id: 'stv-1',
        title: 'Product Explainer',
        description: 'Professional product showcase',
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop',
        script: 'Introducing the future of productivity. Our revolutionary tool helps you work smarter, not harder. With AI-powered features, you can accomplish more in less time.'
      },
      {
        id: 'stv-2',
        title: 'Motivational Video',
        description: 'Inspiring story with narration',
        thumbnail: 'https://images.unsplash.com/photo-1504805572947-34fad45aed93?w=300&h=200&fit=crop',
        script: 'Every great journey begins with a single step. Today is the day you start building the life you have always dreamed of. Believe in yourself and take action.'
      },
      {
        id: 'stv-3',
        title: 'Educational Content',
        description: 'Learning made engaging',
        thumbnail: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300&h=200&fit=crop',
        script: 'Did you know that the human brain processes images 60,000 times faster than text? This is why video content is so powerful for learning and retention.'
      }
    ],
    extendedExamples: generateExtendedExamples('script-to-video', [])
  },
  {
    id: 'music-to-video',
    name: 'Music to Video',
    description: 'Create visuals synchronized to music',
    icon: Music,
    examples: [
      {
        id: 'mtv-1',
        title: 'Music Visualizer',
        description: 'Abstract audio-reactive visuals',
        thumbnail: 'https://images.unsplash.com/photo-1614149162883-504ce4d13909?w=300&h=200&fit=crop',
        prompt: 'Abstract colorful audio visualizer, neon waves pulsing to music, dark background, electronic aesthetic'
      },
      {
        id: 'mtv-2',
        title: 'Lyric Video',
        description: 'Animated lyrics with motion',
        thumbnail: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=200&fit=crop',
        prompt: 'Kinetic typography animation, words flowing and dancing, modern minimal design, smooth transitions'
      },
      {
        id: 'mtv-3',
        title: 'Concert Ambiance',
        description: 'Live performance atmosphere',
        thumbnail: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=300&h=200&fit=crop',
        prompt: 'Concert stage with dramatic lighting, crowd silhouettes, smoke effects, energetic atmosphere'
      }
    ],
    extendedExamples: generateExtendedExamples('music-to-video', [])
  },
  {
    id: 'article-to-video',
    name: 'Article to Video',
    description: 'Transform articles into engaging videos',
    icon: Newspaper,
    examples: [
      {
        id: 'atv-1',
        title: 'News Summary',
        description: 'Breaking news style video',
        thumbnail: 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=300&h=200&fit=crop',
        prompt: 'Professional news broadcast style, clean graphics, headline animations, authoritative tone'
      },
      {
        id: 'atv-2',
        title: 'Blog Post Video',
        description: 'Personal blog content',
        thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=300&h=200&fit=crop',
        prompt: 'Cozy lifestyle aesthetic, soft lighting, personal storytelling visuals, authentic feel'
      },
      {
        id: 'atv-3',
        title: 'Tech Review',
        description: 'Tech product breakdown',
        thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&h=200&fit=crop',
        prompt: 'Modern tech review style, clean product shots, animated specifications, professional presentation'
      }
    ],
    extendedExamples: generateExtendedExamples('article-to-video', [])
  },
  {
    id: 'audio-video-to-video',
    name: 'Audio/Video to Video',
    description: 'Transform existing media into new content',
    icon: Film,
    examples: [
      {
        id: 'avv-1',
        title: 'Podcast Clip',
        description: 'Turn podcast into video',
        thumbnail: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=300&h=200&fit=crop',
        prompt: 'Podcast studio visualization, waveform animation, speaker avatars, engaging captions'
      },
      {
        id: 'avv-2',
        title: 'Video Remix',
        description: 'Remix and enhance video',
        thumbnail: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=300&h=200&fit=crop',
        prompt: 'Dynamic video editing effects, color grading, smooth transitions, modern style'
      },
      {
        id: 'avv-3',
        title: 'Voice Over Video',
        description: 'Add visuals to audio',
        thumbnail: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=300&h=200&fit=crop',
        prompt: 'Professional voiceover visualization, matching visuals to narration, seamless sync'
      }
    ],
    extendedExamples: generateExtendedExamples('audio-video-to-video', [])
  },
  {
    id: 'talking-avatar',
    name: 'Talking Avatar',
    description: 'Create AI-powered talking avatars',
    icon: UserCircle,
    examples: [
      {
        id: 'ta-1',
        title: 'Professional Presenter',
        description: 'Business presentation style',
        thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop',
        prompt: 'Professional business presenter, clean background, confident expression, corporate attire'
      },
      {
        id: 'ta-2',
        title: 'Friendly Instructor',
        description: 'Educational teaching style',
        thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=200&fit=crop',
        prompt: 'Friendly teacher avatar, warm smile, casual professional look, welcoming presence'
      },
      {
        id: 'ta-3',
        title: 'Social Influencer',
        description: 'Casual social media style',
        thumbnail: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=200&fit=crop',
        prompt: 'Young trendy influencer, vibrant background, energetic expression, social media aesthetic'
      }
    ],
    extendedExamples: generateExtendedExamples('talking-avatar', [])
  }
];

interface VideoCategorySelectorProps {
  selectedCategory: VideoCategory | null;
  onCategoryChange: (category: VideoCategory) => void;
  onExampleSelect: (example: CategoryExample) => void;
}

const FAVORITES_STORAGE_KEY = 'video-example-favorites';

const loadFavorites = (): string[] => {
  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveFavorites = (favorites: string[]) => {
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
};

export const VideoCategorySelector = ({
  selectedCategory,
  onCategoryChange,
  onExampleSelect
}: VideoCategorySelectorProps) => {
  const [showAllExamples, setShowAllExamples] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [dialogTab, setDialogTab] = useState<'all' | 'favorites'>('all');

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const selectedConfig = categories.find(c => c.id === selectedCategory);

  const handleCategoryClick = (categoryId: VideoCategory) => {
    onCategoryChange(categoryId);
  };

  const handleExampleClick = (example: CategoryExample) => {
    onExampleSelect(example);
    setShowAllExamples(false);
  };

  const toggleFavorite = (exampleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const newFavorites = prev.includes(exampleId)
        ? prev.filter(id => id !== exampleId)
        : [...prev, exampleId];
      saveFavorites(newFavorites);
      return newFavorites;
    });
  };

  const isFavorite = (exampleId: string) => favorites.includes(exampleId);

  const allExamples = selectedConfig 
    ? [...selectedConfig.examples, ...selectedConfig.extendedExamples]
    : [];

  const favoriteExamples = allExamples.filter(ex => isFavorite(ex.id));

  return (
    <div className="space-y-4">
      <label className="text-sm font-medium mb-2 block">
        Choose video type
      </label>
      
      {/* Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {categories.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.id;
          
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={cn(
                'p-3 rounded-xl border-2 transition-all text-left',
                isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 bg-card/50'
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className={cn(
                  'w-4 h-4',
                  isSelected ? 'text-primary' : 'text-muted-foreground'
                )} />
                <span className={cn(
                  'text-xs font-medium truncate',
                  isSelected ? 'text-primary' : 'text-foreground'
                )}>
                  {category.name}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground line-clamp-1">
                {category.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Examples Section */}
      <AnimatePresence>
        {selectedCategory && selectedConfig && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">
                  Examples
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllExamples(true)}
                  className="h-7 text-xs"
                >
                  View more <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {selectedConfig.examples.map((example, index) => (
                  <motion.button
                    key={example.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleExampleClick(example)}
                    className="group relative overflow-hidden rounded-lg border border-border hover:border-primary/50 transition-all"
                  >
                    <div className="aspect-video relative">
                      <img
                        src={example.thumbnail}
                        alt={example.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <button
                        onClick={(e) => toggleFavorite(example.id, e)}
                        className="absolute top-1.5 right-1.5 z-10 p-1 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                      >
                        <Heart 
                          className={cn(
                            "w-3.5 h-3.5 transition-colors",
                            isFavorite(example.id) 
                              ? "fill-red-500 text-red-500" 
                              : "text-white/70 hover:text-white"
                          )} 
                        />
                      </button>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-primary-foreground" />
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-white text-xs font-medium truncate">
                          {example.title}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View More Dialog */}
      <Dialog open={showAllExamples} onOpenChange={setShowAllExamples}>
        <DialogContent className="max-w-4xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedConfig && (
                <>
                  <selectedConfig.icon className="w-5 h-5 text-primary" />
                  {selectedConfig.name} Examples
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          <Tabs value={dialogTab} onValueChange={(v) => setDialogTab(v as 'all' | 'favorites')} className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="all" className="gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                All Examples
              </TabsTrigger>
              <TabsTrigger value="favorites" className="gap-1.5">
                <Star className="w-3.5 h-3.5" />
                Favorites ({favoriteExamples.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-0">
              <ScrollArea className="h-[calc(85vh-180px)] pr-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {allExamples.map((example, index) => (
                    <motion.button
                      key={example.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.02 }}
                      onClick={() => handleExampleClick(example)}
                      className="group relative overflow-hidden rounded-lg border border-border hover:border-primary transition-all text-left"
                    >
                      <div className="aspect-video relative">
                        <img
                          src={example.thumbnail}
                          alt={example.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        <button
                          onClick={(e) => toggleFavorite(example.id, e)}
                          className="absolute top-1.5 right-1.5 z-10 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                        >
                          <Heart 
                            className={cn(
                              "w-4 h-4 transition-colors",
                              isFavorite(example.id) 
                                ? "fill-red-500 text-red-500" 
                                : "text-white/70 hover:text-white"
                            )} 
                          />
                        </button>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-primary-foreground" />
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <p className="text-white text-xs font-medium truncate">
                            {example.title}
                          </p>
                          <p className="text-white/70 text-[10px] truncate">
                            {example.description}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="favorites" className="mt-0">
              <ScrollArea className="h-[calc(85vh-180px)] pr-4">
                {favoriteExamples.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Heart className="w-12 h-12 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground text-sm">No favorites yet</p>
                    <p className="text-muted-foreground/70 text-xs mt-1">
                      Click the heart icon on any example to save it here
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {favoriteExamples.map((example, index) => (
                      <motion.button
                        key={example.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.02 }}
                        onClick={() => handleExampleClick(example)}
                        className="group relative overflow-hidden rounded-lg border border-border hover:border-primary transition-all text-left"
                      >
                        <div className="aspect-video relative">
                          <img
                            src={example.thumbnail}
                            alt={example.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          <button
                            onClick={(e) => toggleFavorite(example.id, e)}
                            className="absolute top-1.5 right-1.5 z-10 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                          >
                            <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                          </button>
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                              <Sparkles className="w-5 h-5 text-primary-foreground" />
                            </div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-2">
                            <p className="text-white text-xs font-medium truncate">
                              {example.title}
                            </p>
                            <p className="text-white/70 text-[10px] truncate">
                              {example.description}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export { categories };
export type { CategoryExample };
