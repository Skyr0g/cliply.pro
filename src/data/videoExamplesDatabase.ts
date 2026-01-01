// Extensive video examples database organized by category
// Each category contains 50+ examples for comprehensive coverage

export interface VideoExample {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  prompt?: string;
  script?: string;
  tags?: string[];
}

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
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8?w=300&h=200&fit=crop',
];

const getThumbnail = (index: number) => thumbnails[index % thumbnails.length];

export const promptToVideoExamples: VideoExample[] = [
  // Nature & Landscapes (15)
  { id: 'ptv-1', title: 'Cinematic Nature', description: 'Drone shot over mountains at sunset', thumbnail: getThumbnail(0), prompt: 'Cinematic drone shot flying over snow-capped mountains at golden hour, lens flare, epic scale, 4K quality', tags: ['nature', 'drone', 'mountains', 'sunset'] },
  { id: 'ptv-2', title: 'Urban Timelapse', description: 'City skyline day to night transition', thumbnail: getThumbnail(1), prompt: 'Timelapse of city skyline transitioning from day to night, lights turning on, stars appearing, smooth motion', tags: ['city', 'timelapse', 'urban', 'night'] },
  { id: 'ptv-3', title: 'Ocean Waves', description: 'Peaceful ocean waves on sandy beach', thumbnail: getThumbnail(2), prompt: 'Slow motion waves crashing on pristine sandy beach, crystal clear turquoise water, tropical paradise', tags: ['ocean', 'beach', 'waves', 'tropical'] },
  { id: 'ptv-4', title: 'Desert Sunset', description: 'Golden dunes at dusk', thumbnail: getThumbnail(3), prompt: 'Sweeping drone shot over Sahara desert dunes at sunset, golden light casting long shadows, peaceful atmosphere', tags: ['desert', 'sunset', 'dunes', 'drone'] },
  { id: 'ptv-5', title: 'Northern Lights', description: 'Aurora borealis dancing', thumbnail: getThumbnail(4), prompt: 'Time-lapse of northern lights dancing over snowy mountains, vibrant greens and purples, star-filled sky', tags: ['aurora', 'night', 'arctic', 'stars'] },
  { id: 'ptv-6', title: 'Waterfall Magic', description: 'Majestic waterfall close-up', thumbnail: getThumbnail(5), prompt: 'Slow motion waterfall cascading down rocks, mist rising, rainbow in spray, lush green surroundings', tags: ['waterfall', 'nature', 'forest', 'water'] },
  { id: 'ptv-7', title: 'Cherry Blossoms', description: 'Spring in Japan', thumbnail: getThumbnail(6), prompt: 'Cherry blossom petals falling in slow motion, traditional Japanese garden, peaceful spring day', tags: ['japan', 'spring', 'flowers', 'peaceful'] },
  { id: 'ptv-8', title: 'Storm Chase', description: 'Dramatic thunderstorm', thumbnail: getThumbnail(7), prompt: 'Dramatic thunderstorm approaching plains, lightning strikes, dark clouds, epic weather footage', tags: ['storm', 'lightning', 'weather', 'dramatic'] },
  { id: 'ptv-9', title: 'Volcano Eruption', description: 'Lava flowing at night', thumbnail: getThumbnail(8), prompt: 'Volcano erupting at night, glowing lava flowing, smoke rising, dramatic natural power', tags: ['volcano', 'lava', 'night', 'dramatic'] },
  { id: 'ptv-10', title: 'Winter Wonderland', description: 'Snowy landscape', thumbnail: getThumbnail(9), prompt: 'Fresh snow falling on peaceful winter forest, pine trees covered in white, cozy cabin in distance', tags: ['winter', 'snow', 'forest', 'peaceful'] },
  { id: 'ptv-11', title: 'Autumn Colors', description: 'Fall foliage', thumbnail: getThumbnail(10), prompt: 'Drone over autumn forest, vibrant red and orange leaves, winding river, crisp fall day', tags: ['autumn', 'fall', 'forest', 'colorful'] },
  { id: 'ptv-12', title: 'Ice Cave', description: 'Frozen wonderland', thumbnail: getThumbnail(11), prompt: 'Walking through blue ice cave in glacier, crystal formations, natural light filtering through', tags: ['ice', 'cave', 'glacier', 'blue'] },
  { id: 'ptv-13', title: 'Starry Night', description: 'Milky Way timelapse', thumbnail: getThumbnail(12), prompt: 'Timelapse of Milky Way rotating over desert landscape, shooting stars, peaceful night', tags: ['stars', 'milkyway', 'night', 'timelapse'] },
  { id: 'ptv-14', title: 'Tropical Storm', description: 'Palm trees in wind', thumbnail: getThumbnail(13), prompt: 'Dramatic tropical storm, palm trees bending in wind, waves crashing, powerful nature', tags: ['storm', 'tropical', 'wind', 'dramatic'] },
  { id: 'ptv-15', title: 'Canyon Flight', description: 'Grand Canyon aerial', thumbnail: getThumbnail(14), prompt: 'Flying through Grand Canyon at golden hour, layered rock formations, dramatic shadows', tags: ['canyon', 'aerial', 'desert', 'epic'] },
  
  // Urban & City (10)
  { id: 'ptv-16', title: 'City Rain', description: 'Neon reflections in rain', thumbnail: getThumbnail(15), prompt: 'Rainy night in Tokyo, neon signs reflecting on wet streets, cars passing, cinematic mood', tags: ['city', 'rain', 'neon', 'night'] },
  { id: 'ptv-17', title: 'Futuristic City', description: 'Sci-fi metropolis', thumbnail: getThumbnail(16), prompt: 'Flying through futuristic cyberpunk city, neon lights, flying cars, holographic advertisements', tags: ['scifi', 'cyberpunk', 'future', 'neon'] },
  { id: 'ptv-18', title: 'Street Life', description: 'Busy downtown scene', thumbnail: getThumbnail(17), prompt: 'Bustling city street, diverse crowd walking, street vendors, golden hour lighting', tags: ['street', 'urban', 'people', 'city'] },
  { id: 'ptv-19', title: 'Rooftop View', description: 'City from above', thumbnail: getThumbnail(18), prompt: 'Panoramic view from skyscraper rooftop, city lights at dusk, glass and steel reflections', tags: ['rooftop', 'skyline', 'dusk', 'urban'] },
  { id: 'ptv-20', title: 'Subway Motion', description: 'Underground transit', thumbnail: getThumbnail(19), prompt: 'Fast motion through subway tunnels, lights streaking, train arriving, urban energy', tags: ['subway', 'metro', 'urban', 'motion'] },
  { id: 'ptv-21', title: 'Night Market', description: 'Asian street food scene', thumbnail: getThumbnail(20), prompt: 'Vibrant night market, street food stalls, lanterns, steam rising, crowds shopping', tags: ['market', 'night', 'food', 'asia'] },
  { id: 'ptv-22', title: 'Bridge Crossing', description: 'Iconic bridge at sunset', thumbnail: getThumbnail(21), prompt: 'Crossing iconic suspension bridge at sunset, traffic flowing, city skyline backdrop', tags: ['bridge', 'sunset', 'traffic', 'city'] },
  { id: 'ptv-23', title: 'Skyscraper Rise', description: 'Looking up at towers', thumbnail: getThumbnail(22), prompt: 'Looking up at glass skyscrapers, clouds reflecting, dramatic perspective, modern architecture', tags: ['skyscraper', 'architecture', 'urban', 'modern'] },
  { id: 'ptv-24', title: 'Cafe Window', description: 'Cozy coffee shop view', thumbnail: getThumbnail(23), prompt: 'Rain on cafe window, warm interior glow, people walking by outside, cozy atmosphere', tags: ['cafe', 'rain', 'cozy', 'urban'] },
  { id: 'ptv-25', title: 'Traffic Flow', description: 'Hyperlapse of cars', thumbnail: getThumbnail(24), prompt: 'Hyperlapse of traffic flowing through intersection at night, light trails, organized chaos', tags: ['traffic', 'night', 'hyperlapse', 'city'] },
  
  // Abstract & Artistic (10)
  { id: 'ptv-26', title: 'Abstract Flow', description: 'Liquid art motion', thumbnail: getThumbnail(25), prompt: 'Abstract liquid art, flowing colors mixing, smooth transitions, mesmerizing patterns', tags: ['abstract', 'art', 'liquid', 'colorful'] },
  { id: 'ptv-27', title: 'Neon Dreams', description: 'Synthwave aesthetic', thumbnail: getThumbnail(26), prompt: 'Retro synthwave landscape, neon grid, sunset colors, 80s aesthetic, digital art style', tags: ['synthwave', 'retro', 'neon', '80s'] },
  { id: 'ptv-28', title: 'Particle Dance', description: 'Floating light particles', thumbnail: getThumbnail(27), prompt: 'Millions of light particles dancing in darkness, forming patterns, magical atmosphere', tags: ['particles', 'light', 'abstract', 'magic'] },
  { id: 'ptv-29', title: 'Fractal Zoom', description: 'Infinite mathematical patterns', thumbnail: getThumbnail(28), prompt: 'Endless fractal zoom, intricate mathematical patterns, psychedelic colors, mesmerizing', tags: ['fractal', 'abstract', 'psychedelic', 'infinite'] },
  { id: 'ptv-30', title: 'Ink in Water', description: 'Color diffusion', thumbnail: getThumbnail(29), prompt: 'Colored ink slowly diffusing in crystal clear water, organic patterns forming, serene', tags: ['ink', 'water', 'abstract', 'organic'] },
  { id: 'ptv-31', title: 'Geometric Forms', description: 'Moving 3D shapes', thumbnail: getThumbnail(30), prompt: 'Abstract 3D geometric shapes morphing and rotating, metallic surfaces, studio lighting', tags: ['3d', 'geometric', 'abstract', 'modern'] },
  { id: 'ptv-32', title: 'Light Painting', description: 'Long exposure art', thumbnail: getThumbnail(31), prompt: 'Light painting photography in motion, trails of color, dark background, artistic', tags: ['light', 'art', 'abstract', 'trails'] },
  { id: 'ptv-33', title: 'Smoke Art', description: 'Colored smoke patterns', thumbnail: getThumbnail(32), prompt: 'Colored smoke swirling in slow motion, forming abstract patterns, dark background', tags: ['smoke', 'abstract', 'colorful', 'slow motion'] },
  { id: 'ptv-34', title: 'Glitch Art', description: 'Digital distortion', thumbnail: getThumbnail(33), prompt: 'Digital glitch art animation, distorted imagery, RGB split, VHS aesthetic', tags: ['glitch', 'digital', 'vhs', 'distortion'] },
  { id: 'ptv-35', title: 'Kaleidoscope', description: 'Symmetrical patterns', thumbnail: getThumbnail(34), prompt: 'Kaleidoscope patterns rotating and transforming, vibrant colors, hypnotic motion', tags: ['kaleidoscope', 'symmetry', 'pattern', 'hypnotic'] },
  
  // Space & Sci-Fi (10)
  { id: 'ptv-36', title: 'Space Journey', description: 'Flying through nebula', thumbnail: getThumbnail(35), prompt: 'Flying through colorful nebula in space, stars twinkling, cosmic dust, epic sci-fi atmosphere', tags: ['space', 'nebula', 'scifi', 'cosmic'] },
  { id: 'ptv-37', title: 'Planet Rise', description: 'Alien world horizon', thumbnail: getThumbnail(36), prompt: 'Sunrise over alien planet surface, rings in sky, multiple moons, otherworldly landscape', tags: ['space', 'planet', 'alien', 'sunrise'] },
  { id: 'ptv-38', title: 'Asteroid Field', description: 'Navigating space rocks', thumbnail: getThumbnail(37), prompt: 'Flying through dense asteroid field, near misses, spacecraft POV, intense action', tags: ['space', 'asteroid', 'scifi', 'action'] },
  { id: 'ptv-39', title: 'Black Hole', description: 'Event horizon approach', thumbnail: getThumbnail(38), prompt: 'Approaching massive black hole, light bending, accretion disk glowing, scientific visualization', tags: ['space', 'blackhole', 'cosmic', 'scifi'] },
  { id: 'ptv-40', title: 'Space Station', description: 'Orbital view', thumbnail: getThumbnail(39), prompt: 'Space station orbiting Earth, solar panels rotating, Earth in background, peaceful orbit', tags: ['space', 'station', 'earth', 'orbit'] },
  { id: 'ptv-41', title: 'Warp Speed', description: 'Faster than light', thumbnail: getThumbnail(0), prompt: 'Jumping to warp speed, stars stretching into lines, hyperspace tunnel effect', tags: ['space', 'warp', 'scifi', 'speed'] },
  { id: 'ptv-42', title: 'Moon Landing', description: 'Lunar surface', thumbnail: getThumbnail(1), prompt: 'Landing on moon surface, dust clouds, Earth in sky, historic moment recreation', tags: ['moon', 'space', 'landing', 'historic'] },
  { id: 'ptv-43', title: 'Galaxy Spiral', description: 'Cosmic scale', thumbnail: getThumbnail(2), prompt: 'Zooming out from star to reveal entire spiral galaxy, billions of stars, cosmic scale', tags: ['galaxy', 'space', 'cosmic', 'stars'] },
  { id: 'ptv-44', title: 'Solar Flare', description: 'Sun activity', thumbnail: getThumbnail(3), prompt: 'Massive solar flare erupting from sun surface, plasma arcs, extreme heat visualization', tags: ['sun', 'solar', 'space', 'fire'] },
  { id: 'ptv-45', title: 'Alien City', description: 'Extraterrestrial civilization', thumbnail: getThumbnail(4), prompt: 'Futuristic alien city on distant planet, bioluminescent architecture, otherworldly technology', tags: ['alien', 'city', 'scifi', 'future'] },
  
  // Wildlife & Animals (10)
  { id: 'ptv-46', title: 'Safari Wildlife', description: 'African savanna', thumbnail: getThumbnail(5), prompt: 'Golden hour on African savanna, elephants walking to watering hole, acacia trees silhouetted', tags: ['safari', 'africa', 'elephants', 'wildlife'] },
  { id: 'ptv-47', title: 'Coral Reef', description: 'Underwater paradise', thumbnail: getThumbnail(6), prompt: 'Swimming through vibrant coral reef, tropical fish, crystal clear water, sunlight filtering through', tags: ['underwater', 'coral', 'fish', 'ocean'] },
  { id: 'ptv-48', title: 'Wolf Pack', description: 'Wild hunters', thumbnail: getThumbnail(7), prompt: 'Wolf pack running through snowy forest, breath visible, hunting formation, wild power', tags: ['wolves', 'snow', 'wildlife', 'hunting'] },
  { id: 'ptv-49', title: 'Bird Migration', description: 'Flock in flight', thumbnail: getThumbnail(8), prompt: 'Thousands of birds in synchronized flight, murmurations, sunset sky backdrop', tags: ['birds', 'migration', 'sunset', 'nature'] },
  { id: 'ptv-50', title: 'Polar Bears', description: 'Arctic wildlife', thumbnail: getThumbnail(9), prompt: 'Polar bear family on ice floe, cubs playing, arctic ocean, pristine wilderness', tags: ['polar', 'arctic', 'bears', 'wildlife'] },
  { id: 'ptv-51', title: 'Rainforest Life', description: 'Jungle creatures', thumbnail: getThumbnail(10), prompt: 'Colorful birds and monkeys in lush rainforest, vines and waterfalls, biodiversity', tags: ['rainforest', 'jungle', 'birds', 'nature'] },
  { id: 'ptv-52', title: 'Whale Song', description: 'Ocean giants', thumbnail: getThumbnail(11), prompt: 'Humpback whales swimming gracefully, underwater ballet, sunbeams, peaceful ocean', tags: ['whales', 'ocean', 'underwater', 'peaceful'] },
  { id: 'ptv-53', title: 'Lion Pride', description: 'Kings of the savanna', thumbnail: getThumbnail(12), prompt: 'Lion pride resting under acacia tree, golden savanna grass, majestic presence', tags: ['lions', 'safari', 'africa', 'wildlife'] },
  { id: 'ptv-54', title: 'Butterfly Garden', description: 'Colorful insects', thumbnail: getThumbnail(13), prompt: 'Hundreds of colorful butterflies in tropical garden, slow motion, magical atmosphere', tags: ['butterflies', 'garden', 'colorful', 'nature'] },
  { id: 'ptv-55', title: 'Deep Sea', description: 'Bioluminescent creatures', thumbnail: getThumbnail(14), prompt: 'Bioluminescent deep sea creatures, glowing jellyfish, mysterious ocean depths', tags: ['deepsea', 'bioluminescent', 'ocean', 'mysterious'] },
];

export const scriptToVideoExamples: VideoExample[] = [
  // Business & Corporate (15)
  { id: 'stv-1', title: 'Product Explainer', description: 'Professional product showcase', thumbnail: getThumbnail(0), script: 'Introducing the future of productivity. Our revolutionary tool helps you work smarter, not harder. With AI-powered features, you can accomplish more in less time.', tags: ['product', 'business', 'explainer', 'tech'] },
  { id: 'stv-2', title: 'Motivational Video', description: 'Inspiring story with narration', thumbnail: getThumbnail(1), script: 'Every great journey begins with a single step. Today is the day you start building the life you have always dreamed of. Believe in yourself and take action.', tags: ['motivation', 'inspiration', 'personal', 'success'] },
  { id: 'stv-3', title: 'Educational Content', description: 'Learning made engaging', thumbnail: getThumbnail(2), script: 'Did you know that the human brain processes images 60,000 times faster than text? This is why video content is so powerful for learning and retention.', tags: ['education', 'learning', 'facts', 'science'] },
  { id: 'stv-4', title: 'Startup Pitch', description: 'Investor presentation', thumbnail: getThumbnail(3), script: 'We are revolutionizing the way businesses connect with customers. Our AI-powered platform increases engagement by 300 percent. Join us in shaping the future.', tags: ['startup', 'pitch', 'investor', 'tech'] },
  { id: 'stv-5', title: 'Brand Story', description: 'Company origin tale', thumbnail: getThumbnail(4), script: 'It all started in a small garage with a big dream. Today, we serve millions of customers worldwide with our innovative solutions. This is our story.', tags: ['brand', 'story', 'origin', 'company'] },
  { id: 'stv-6', title: 'Customer Success', description: 'Testimonial style', thumbnail: getThumbnail(5), script: 'Before using this platform, we struggled with productivity. Now our team saves 10 hours every week and delivers better results. It changed everything.', tags: ['testimonial', 'customer', 'success', 'case study'] },
  { id: 'stv-7', title: 'How It Works', description: 'Process explainer', thumbnail: getThumbnail(6), script: 'Step one: upload your content. Step two: our AI analyzes and enhances it. Step three: download your professional result. It is that simple.', tags: ['tutorial', 'process', 'howto', 'explainer'] },
  { id: 'stv-8', title: 'Vision Statement', description: 'Future-focused', thumbnail: getThumbnail(7), script: 'Imagine a world where technology empowers everyone. Where barriers disappear and possibilities become endless. This is our vision for tomorrow.', tags: ['vision', 'future', 'mission', 'corporate'] },
  { id: 'stv-9', title: 'Problem Solution', description: 'Pain point focus', thumbnail: getThumbnail(8), script: 'Tired of wasting hours on manual tasks? There is a better way. Our automation tools handle the work so you can focus on what matters most.', tags: ['problem', 'solution', 'automation', 'efficiency'] },
  { id: 'stv-10', title: 'Feature Highlight', description: 'Product showcase', thumbnail: getThumbnail(9), script: 'Introducing our newest feature: real-time collaboration. Work together seamlessly, no matter where your team is located. Productivity without boundaries.', tags: ['feature', 'product', 'collaboration', 'tech'] },
  { id: 'stv-11', title: 'Industry Insights', description: 'Thought leadership', thumbnail: getThumbnail(10), script: 'The market is changing faster than ever. Companies that adapt will thrive. Here are three trends you absolutely need to know about right now.', tags: ['industry', 'trends', 'insights', 'thought leadership'] },
  { id: 'stv-12', title: 'Event Promo', description: 'Conference announcement', thumbnail: getThumbnail(11), script: 'Join us for the biggest event of the year. Three days of insights, networking, and inspiration. Early bird tickets available now. Do not miss out.', tags: ['event', 'conference', 'promo', 'announcement'] },
  { id: 'stv-13', title: 'Team Introduction', description: 'Meet the team', thumbnail: getThumbnail(12), script: 'Behind every great product is an amazing team. Meet the passionate people who make our mission possible. Together, we build the future.', tags: ['team', 'culture', 'people', 'company'] },
  { id: 'stv-14', title: 'Case Study', description: 'Results showcase', thumbnail: getThumbnail(13), script: 'When Company X came to us, they faced a major challenge. Six months later, their revenue had grown by 150 percent. Here is exactly how we did it.', tags: ['case study', 'results', 'success', 'roi'] },
  { id: 'stv-15', title: 'Year in Review', description: 'Annual highlights', thumbnail: getThumbnail(14), script: 'What a year it has been. From launching new products to reaching new milestones, let us celebrate our incredible journey together. Thank you for being part of it.', tags: ['review', 'annual', 'highlights', 'celebration'] },
  
  // Marketing & Sales (10)
  { id: 'stv-16', title: 'Product Launch', description: 'New release announcement', thumbnail: getThumbnail(15), script: 'After months of development, we are thrilled to announce our latest innovation. Designed with you in mind, this changes everything you know about productivity.', tags: ['launch', 'product', 'announcement', 'marketing'] },
  { id: 'stv-17', title: 'Sale Announcement', description: 'Limited time offer', thumbnail: getThumbnail(16), script: 'For a limited time only, get 50 percent off our entire catalog. This exclusive offer ends soon. Do not wait. Transform your workflow today at half the price.', tags: ['sale', 'offer', 'discount', 'urgency'] },
  { id: 'stv-18', title: 'Social Proof', description: 'Trust building', thumbnail: getThumbnail(17), script: 'Join over one million satisfied customers who have transformed their businesses with our platform. See why industry leaders choose us every single day.', tags: ['social proof', 'trust', 'customers', 'credibility'] },
  { id: 'stv-19', title: 'Comparison Video', description: 'Us vs competitors', thumbnail: getThumbnail(18), script: 'You have options. But here is why thousands of customers choose us over the competition every single day. The difference is clear when you look at the results.', tags: ['comparison', 'competitive', 'features', 'value'] },
  { id: 'stv-20', title: 'Free Trial Promo', description: 'Try before you buy', thumbnail: getThumbnail(19), script: 'Experience the power of our platform with a free 14-day trial. No credit card required. No strings attached. See for yourself why users love us.', tags: ['trial', 'free', 'promo', 'cta'] },
  { id: 'stv-21', title: 'Referral Program', description: 'Share and earn', thumbnail: getThumbnail(20), script: 'Love our product? Share it with friends and earn rewards. For every successful referral, you both get one month free. Sharing has never been so rewarding.', tags: ['referral', 'rewards', 'sharing', 'program'] },
  { id: 'stv-22', title: 'Upgrade Pitch', description: 'Premium features', thumbnail: getThumbnail(21), script: 'Ready to unlock your full potential? Upgrade to Pro and access advanced features, priority support, and unlimited usage. Your success deserves the best tools.', tags: ['upgrade', 'premium', 'features', 'upsell'] },
  { id: 'stv-23', title: 'Bundle Offer', description: 'Package deal', thumbnail: getThumbnail(22), script: 'Get more for less with our exclusive bundle. Everything you need in one package at an unbeatable price. The smart choice for serious professionals.', tags: ['bundle', 'offer', 'package', 'value'] },
  { id: 'stv-24', title: 'Seasonal Campaign', description: 'Holiday special', thumbnail: getThumbnail(23), script: 'This holiday season, give the gift of productivity. Special pricing available now through the end of the year. Make this the year everything changes.', tags: ['seasonal', 'holiday', 'campaign', 'special'] },
  { id: 'stv-25', title: 'Reactivation', description: 'Win-back message', thumbnail: getThumbnail(24), script: 'We miss you. A lot has changed since you last visited. New features, better performance, same commitment to your success. Come back and see what is new.', tags: ['reactivation', 'winback', 'return', 'update'] },
  
  // Educational & Tutorial (15)
  { id: 'stv-26', title: 'Tutorial Intro', description: 'Learning series', thumbnail: getThumbnail(25), script: 'Welcome to our masterclass series. In the next few minutes, you will learn techniques that took us years to perfect. Let us get started on this journey.', tags: ['tutorial', 'masterclass', 'learning', 'intro'] },
  { id: 'stv-27', title: 'Quick Tip', description: 'Bite-sized lesson', thumbnail: getThumbnail(26), script: 'Here is a quick tip that will save you hours every week. Most people overlook this simple trick, but it makes all the difference. Watch closely.', tags: ['tip', 'quick', 'hack', 'productivity'] },
  { id: 'stv-28', title: 'Deep Dive', description: 'Comprehensive guide', thumbnail: getThumbnail(27), script: 'Today we are going deep into a topic that confuses many beginners. By the end of this video, you will have complete clarity and confidence to take action.', tags: ['deep dive', 'guide', 'comprehensive', 'education'] },
  { id: 'stv-29', title: 'Common Mistakes', description: 'What to avoid', thumbnail: getThumbnail(28), script: 'These five common mistakes cost people thousands of dollars every year. Learn what they are and how to avoid them before it is too late.', tags: ['mistakes', 'avoid', 'tips', 'warning'] },
  { id: 'stv-30', title: 'Step by Step', description: 'Walkthrough guide', thumbnail: getThumbnail(29), script: 'Follow along as I walk you through the entire process step by step. Pause whenever you need to. By the end, you will have mastered this skill.', tags: ['tutorial', 'walkthrough', 'step by step', 'guide'] },
  { id: 'stv-31', title: 'Expert Interview', description: 'Industry wisdom', thumbnail: getThumbnail(30), script: 'Today I am joined by an industry expert with over 20 years of experience. The insights shared in this conversation will change how you think about success.', tags: ['interview', 'expert', 'wisdom', 'podcast'] },
  { id: 'stv-32', title: 'FAQ Video', description: 'Common questions', thumbnail: getThumbnail(31), script: 'We hear you. Here are answers to the questions we get asked most often, all in one place. Everything you need to know, clearly explained.', tags: ['faq', 'questions', 'answers', 'help'] },
  { id: 'stv-33', title: 'Onboarding Welcome', description: 'New user guide', thumbnail: getThumbnail(32), script: 'Welcome aboard! We are thrilled to have you. Let me show you around and help you get started on the right foot. Your journey begins here.', tags: ['onboarding', 'welcome', 'guide', 'new user'] },
  { id: 'stv-34', title: 'Best Practices', description: 'Pro recommendations', thumbnail: getThumbnail(33), script: 'After helping thousands of users, we have identified the practices that separate beginners from experts. These are the habits of highly successful users.', tags: ['best practices', 'tips', 'expert', 'success'] },
  { id: 'stv-35', title: 'Troubleshooting', description: 'Problem solving', thumbnail: getThumbnail(34), script: 'Running into issues? Don not worry. In this video, we cover the most common problems and exactly how to fix them. You will be back on track in no time.', tags: ['troubleshooting', 'help', 'fix', 'support'] },
  { id: 'stv-36', title: 'Behind the Scenes', description: 'Company culture', thumbnail: getThumbnail(35), script: 'Ever wonder what happens behind the scenes? Take a peek into our office and meet the people who make it all happen. This is who we really are.', tags: ['behind scenes', 'culture', 'team', 'authentic'] },
  { id: 'stv-37', title: 'Tips and Tricks', description: 'Pro advice', thumbnail: getThumbnail(36), script: 'Want to level up your skills? Here are five insider tips that will transform the way you work. Number three is going to blow your mind.', tags: ['tips', 'tricks', 'hacks', 'pro'] },
  { id: 'stv-38', title: 'Webinar Recap', description: 'Event highlights', thumbnail: getThumbnail(37), script: 'Missed our latest webinar? Here are the key takeaways in under five minutes. All the insights without the time commitment. Let us dive in.', tags: ['webinar', 'recap', 'highlights', 'summary'] },
  { id: 'stv-39', title: 'Industry News', description: 'Latest updates', thumbnail: getThumbnail(38), script: 'Big changes are happening in our industry right now. Here is what you need to know and how it affects you. Stay ahead of the curve with us.', tags: ['news', 'industry', 'updates', 'trends'] },
  { id: 'stv-40', title: 'Course Preview', description: 'What you will learn', thumbnail: getThumbnail(39), script: 'In this comprehensive course, you will master everything from fundamentals to advanced techniques. Here is a preview of what awaits you inside.', tags: ['course', 'preview', 'learning', 'education'] },
  
  // Additional categories (15)
  { id: 'stv-41', title: 'Thank You Video', description: 'Customer appreciation', thumbnail: getThumbnail(0), script: 'To our amazing community: thank you. Your support and feedback make everything we do possible. We could not have done this without you.', tags: ['thank you', 'appreciation', 'community', 'gratitude'] },
  { id: 'stv-42', title: 'Partnership News', description: 'Collaboration reveal', thumbnail: getThumbnail(1), script: 'Two industry leaders joining forces. Together, we will deliver experiences that neither could create alone. This partnership changes everything.', tags: ['partnership', 'collaboration', 'announcement', 'news'] },
  { id: 'stv-43', title: 'Milestone Celebration', description: 'Achievement story', thumbnail: getThumbnail(2), script: 'We just hit one million users! This milestone belongs to you, our incredible community. Thank you for making this possible. Here is to the next million.', tags: ['milestone', 'celebration', 'achievement', 'community'] },
  { id: 'stv-44', title: 'Recruitment Video', description: 'Join our team', thumbnail: getThumbnail(3), script: 'Looking for your next adventure? We are hiring passionate people who want to make an impact. Join our team and help us build something amazing.', tags: ['recruitment', 'hiring', 'career', 'team'] },
  { id: 'stv-45', title: 'Product Update', description: 'New version launch', thumbnail: getThumbnail(4), script: 'Version 2.0 is here. Faster, smarter, and packed with features you have been asking for. Let us explore what is new in this exciting update.', tags: ['update', 'version', 'features', 'launch'] },
  { id: 'stv-46', title: 'Sustainability Story', description: 'Green initiative', thumbnail: getThumbnail(5), script: 'We believe business can be a force for good. Our commitment to sustainability goes beyond words. Here is how we are making a real difference.', tags: ['sustainability', 'green', 'environment', 'csr'] },
  { id: 'stv-47', title: 'Mission Statement', description: 'Purpose driven', thumbnail: getThumbnail(6), script: 'Our mission is simple: to make professional tools accessible to everyone. No matter your background or budget. Quality for all.', tags: ['mission', 'purpose', 'values', 'accessibility'] },
  { id: 'stv-48', title: 'Crisis Communication', description: 'Transparent update', thumbnail: getThumbnail(7), script: 'We want to address the situation directly. Here is what happened, what we are doing about it, and our commitment to you going forward.', tags: ['crisis', 'communication', 'transparency', 'update'] },
  { id: 'stv-49', title: 'Investor Update', description: 'Quarterly report', thumbnail: getThumbnail(8), script: 'This quarter we achieved record growth across all metrics. Revenue up 45 percent, customer satisfaction at an all-time high. Here are the details.', tags: ['investor', 'quarterly', 'report', 'growth'] },
  { id: 'stv-50', title: 'Community Spotlight', description: 'User stories', thumbnail: getThumbnail(9), script: 'Every day, our users do amazing things. Today we shine a spotlight on members of our community who are making a difference in their industries.', tags: ['community', 'spotlight', 'users', 'stories'] },
  { id: 'stv-51', title: 'Feature Request', description: 'Roadmap preview', thumbnail: getThumbnail(10), script: 'We heard you loud and clear. These are the top requested features and exactly when you can expect them. Your feedback shapes our roadmap.', tags: ['feature', 'roadmap', 'feedback', 'preview'] },
  { id: 'stv-52', title: 'Integration Demo', description: 'Connect your tools', thumbnail: getThumbnail(11), script: 'Our platform integrates seamlessly with tools you already use. Watch how easy it is to connect and supercharge your workflow in minutes.', tags: ['integration', 'demo', 'tools', 'workflow'] },
  { id: 'stv-53', title: 'Security Update', description: 'Trust and safety', thumbnail: getThumbnail(12), script: 'Your security is our top priority. Here is what we do to protect your data and ensure your peace of mind. Trust is earned, never assumed.', tags: ['security', 'trust', 'safety', 'data'] },
  { id: 'stv-54', title: 'Beta Announcement', description: 'Early access', thumbnail: getThumbnail(13), script: 'Be among the first to try our newest features. Join our beta program and help shape the future of our product. Your feedback matters.', tags: ['beta', 'early access', 'announcement', 'testing'] },
  { id: 'stv-55', title: 'Founder Message', description: 'Personal connection', thumbnail: getThumbnail(14), script: 'Hi, I am the founder. I want to personally thank you for being here and share why we built this company. Your trust means everything to us.', tags: ['founder', 'personal', 'message', 'story'] },
];

export const musicToVideoExamples: VideoExample[] = [
  // Electronic & Dance (15)
  { id: 'mtv-1', title: 'Music Visualizer', description: 'Abstract audio-reactive visuals', thumbnail: getThumbnail(0), prompt: 'Abstract colorful audio visualizer, neon waves pulsing to music, dark background, electronic aesthetic', tags: ['visualizer', 'electronic', 'abstract', 'neon'] },
  { id: 'mtv-2', title: 'EDM Explosion', description: 'Electronic dance visuals', thumbnail: getThumbnail(1), prompt: 'High energy EDM visuals, pulsing lights, crowd jumping, bass drops, festival atmosphere', tags: ['edm', 'festival', 'dance', 'energy'] },
  { id: 'mtv-3', title: 'Techno Underground', description: 'Club scene', thumbnail: getThumbnail(2), prompt: 'Underground techno club, strobe lights, silhouettes dancing, industrial setting, dark atmosphere', tags: ['techno', 'club', 'underground', 'dark'] },
  { id: 'mtv-4', title: 'Synthwave Drive', description: 'Retro night cruise', thumbnail: getThumbnail(3), prompt: 'Night driving on neon highway, retrowave aesthetic, city skyline, 80s vibes, purple and blue', tags: ['synthwave', 'retro', 'neon', '80s'] },
  { id: 'mtv-5', title: 'Drum and Bass', description: 'Fast paced energy', thumbnail: getThumbnail(4), prompt: 'DnB visual journey, fast cuts, urban environments, high energy, neon lights, speed', tags: ['dnb', 'fast', 'urban', 'energy'] },
  { id: 'mtv-6', title: 'Trance Journey', description: 'Euphoric visuals', thumbnail: getThumbnail(5), prompt: 'Trance music visuals, cosmic journey, starfields, euphoric colors, spiritual experience', tags: ['trance', 'cosmic', 'spiritual', 'euphoric'] },
  { id: 'mtv-7', title: 'House Party', description: 'Dance floor vibes', thumbnail: getThumbnail(6), prompt: 'House music party, diverse crowd dancing, disco ball, warm lighting, joyful atmosphere', tags: ['house', 'party', 'dance', 'disco'] },
  { id: 'mtv-8', title: 'Dubstep Drop', description: 'Bass heavy visuals', thumbnail: getThumbnail(7), prompt: 'Dubstep visuals, heavy bass visualization, glitchy effects, dark and aggressive, bass drops', tags: ['dubstep', 'bass', 'glitch', 'aggressive'] },
  { id: 'mtv-9', title: 'Ambient Space', description: 'Cosmic soundscape', thumbnail: getThumbnail(8), prompt: 'Floating through space, nebulas, peaceful cosmic journey, ambient meditation, stars', tags: ['ambient', 'space', 'peaceful', 'cosmic'] },
  { id: 'mtv-10', title: 'Lo-Fi Chill', description: 'Relaxed study vibes', thumbnail: getThumbnail(9), prompt: 'Cozy lo-fi aesthetic, rainy window, coffee steam, soft lighting, studying anime character', tags: ['lofi', 'chill', 'cozy', 'study'] },
  { id: 'mtv-11', title: 'Future Bass', description: 'Colorful energy', thumbnail: getThumbnail(10), prompt: 'Future bass visuals, bright colors, smooth drops, uplifting energy, kawaii aesthetic', tags: ['future bass', 'colorful', 'uplifting', 'cute'] },
  { id: 'mtv-12', title: 'Chiptune Retro', description: '8-bit gaming', thumbnail: getThumbnail(11), prompt: '8-bit video game aesthetic, pixel art, retro gaming visuals, nostalgic arcade', tags: ['chiptune', '8bit', 'retro', 'gaming'] },
  { id: 'mtv-13', title: 'Industrial Beat', description: 'Machine rhythms', thumbnail: getThumbnail(12), prompt: 'Industrial music visuals, factories, machines moving, dark mechanical aesthetic', tags: ['industrial', 'dark', 'mechanical', 'factory'] },
  { id: 'mtv-14', title: 'Psytrance Trip', description: 'Psychedelic visuals', thumbnail: getThumbnail(13), prompt: 'Psychedelic trance visuals, fractal patterns, third eye imagery, hypnotic colors', tags: ['psytrance', 'psychedelic', 'fractal', 'trippy'] },
  { id: 'mtv-15', title: 'Electronica', description: 'Experimental sounds', thumbnail: getThumbnail(14), prompt: 'Experimental electronic visuals, glitch art, abstract forms, avant-garde aesthetic', tags: ['electronica', 'experimental', 'glitch', 'abstract'] },
  
  // Live & Traditional (15)
  { id: 'mtv-16', title: 'Rock Concert', description: 'Live performance energy', thumbnail: getThumbnail(15), prompt: 'Epic rock concert, guitar solo, pyrotechnics, crowd surfing, stadium lights', tags: ['rock', 'concert', 'live', 'energy'] },
  { id: 'mtv-17', title: 'Jazz Club', description: 'Smoky bar atmosphere', thumbnail: getThumbnail(16), prompt: 'Intimate jazz club, saxophone player, dim lighting, smoke, vintage aesthetic', tags: ['jazz', 'club', 'vintage', 'smoky'] },
  { id: 'mtv-18', title: 'Classical Orchestra', description: 'Symphonic elegance', thumbnail: getThumbnail(17), prompt: 'Grand concert hall, orchestra performing, conductor directing, dramatic lighting', tags: ['classical', 'orchestra', 'elegant', 'dramatic'] },
  { id: 'mtv-19', title: 'Acoustic Sunset', description: 'Peaceful guitar session', thumbnail: getThumbnail(18), prompt: 'Acoustic guitar by campfire, sunset beach, peaceful atmosphere, golden tones', tags: ['acoustic', 'sunset', 'peaceful', 'guitar'] },
  { id: 'mtv-20', title: 'Piano Emotions', description: 'Dramatic keys', thumbnail: getThumbnail(19), prompt: 'Grand piano in spotlight, emotional performance, rain on windows, moody lighting', tags: ['piano', 'emotional', 'dramatic', 'rain'] },
  { id: 'mtv-21', title: 'Folk Festival', description: 'Outdoor celebration', thumbnail: getThumbnail(20), prompt: 'Folk music festival, banjos and fiddles, barn dance, string lights, community', tags: ['folk', 'festival', 'outdoor', 'community'] },
  { id: 'mtv-22', title: 'Metal Mayhem', description: 'Heavy performance', thumbnail: getThumbnail(21), prompt: 'Heavy metal concert, headbanging, fire effects, aggressive visuals, mosh pit', tags: ['metal', 'heavy', 'aggressive', 'fire'] },
  { id: 'mtv-23', title: 'Soul Revival', description: 'Gospel power', thumbnail: getThumbnail(22), prompt: 'Gospel choir performing, emotional crescendo, church setting, spiritual energy', tags: ['soul', 'gospel', 'spiritual', 'choir'] },
  { id: 'mtv-24', title: 'Blues Night', description: 'Soulful performance', thumbnail: getThumbnail(23), prompt: 'Blues bar, electric guitar, emotional performance, dim red lighting, whiskey glasses', tags: ['blues', 'soulful', 'bar', 'guitar'] },
  { id: 'mtv-25', title: 'Opera Drama', description: 'Theatrical performance', thumbnail: getThumbnail(24), prompt: 'Opera singer on grand stage, dramatic costume, orchestra pit, chandelier', tags: ['opera', 'theatrical', 'dramatic', 'classical'] },
  { id: 'mtv-26', title: 'Country Roads', description: 'Americana style', thumbnail: getThumbnail(25), prompt: 'Country music video, pickup truck, open fields, sunset, American heartland', tags: ['country', 'americana', 'rural', 'sunset'] },
  { id: 'mtv-27', title: 'Flamenco Fire', description: 'Spanish passion', thumbnail: getThumbnail(26), prompt: 'Flamenco dancer, red dress spinning, Spanish guitar, intense passion, spotlight', tags: ['flamenco', 'spanish', 'passionate', 'dance'] },
  { id: 'mtv-28', title: 'String Quartet', description: 'Chamber music', thumbnail: getThumbnail(27), prompt: 'String quartet in elegant room, candlelight, classical instruments, intimate setting', tags: ['classical', 'strings', 'elegant', 'intimate'] },
  { id: 'mtv-29', title: 'Marching Band', description: 'Parade energy', thumbnail: getThumbnail(28), prompt: 'Marching band on parade, brass instruments, colorful uniforms, patriotic energy', tags: ['marching', 'parade', 'brass', 'energy'] },
  { id: 'mtv-30', title: 'Violin Solo', description: 'Emotional strings', thumbnail: getThumbnail(29), prompt: 'Solo violinist performing, dramatic lighting, emotional music, concert hall silence', tags: ['violin', 'solo', 'emotional', 'dramatic'] },
  
  // Urban & World (20)
  { id: 'mtv-31', title: 'Hip Hop Street', description: 'Urban music video', thumbnail: getThumbnail(30), prompt: 'Urban street style, graffiti walls, dancers, low-rider cars, golden hour city', tags: ['hiphop', 'urban', 'street', 'graffiti'] },
  { id: 'mtv-32', title: 'Trap Visuals', description: 'Dark aesthetic', thumbnail: getThumbnail(31), prompt: 'Dark trap music visuals, glitchy effects, purple and red tones, urban night', tags: ['trap', 'dark', 'glitch', 'urban'] },
  { id: 'mtv-33', title: 'K-Pop Production', description: 'Polished performance', thumbnail: getThumbnail(32), prompt: 'K-pop style production, synchronized dancing, colorful sets, high fashion', tags: ['kpop', 'dance', 'colorful', 'fashion'] },
  { id: 'mtv-34', title: 'Reggae Beach', description: 'Island vibes', thumbnail: getThumbnail(33), prompt: 'Caribbean beach party, reggae band playing, palm trees, sunset, relaxed atmosphere', tags: ['reggae', 'beach', 'caribbean', 'relaxed'] },
  { id: 'mtv-35', title: 'Latin Fire', description: 'Salsa energy', thumbnail: getThumbnail(34), prompt: 'Latin dance party, salsa dancers, tropical colors, passionate movement, celebration', tags: ['latin', 'salsa', 'dance', 'passionate'] },
  { id: 'mtv-36', title: 'Afrobeats Party', description: 'African rhythms', thumbnail: getThumbnail(35), prompt: 'Afrobeats celebration, vibrant colors, dancing, African patterns, pure joy', tags: ['afrobeats', 'african', 'dance', 'vibrant'] },
  { id: 'mtv-37', title: 'World Music', description: 'Cultural fusion', thumbnail: getThumbnail(36), prompt: 'Traditional instruments from around world, cultural dancers, colorful costumes, diversity', tags: ['world', 'cultural', 'diversity', 'traditional'] },
  { id: 'mtv-38', title: 'R&B Slow Jam', description: 'Smooth vibes', thumbnail: getThumbnail(37), prompt: 'R&B music video aesthetic, romantic lighting, smooth movements, intimate mood', tags: ['rnb', 'romantic', 'smooth', 'intimate'] },
  { id: 'mtv-39', title: 'Dancehall Energy', description: 'Caribbean fire', thumbnail: getThumbnail(38), prompt: 'Dancehall party, energetic dancing, tropical night, bass vibrations, celebrations', tags: ['dancehall', 'caribbean', 'party', 'dance'] },
  { id: 'mtv-40', title: 'Bollywood Spectacle', description: 'Indian cinema', thumbnail: getThumbnail(39), prompt: 'Bollywood dance sequence, colorful costumes, synchronized dancers, grand sets', tags: ['bollywood', 'indian', 'dance', 'colorful'] },
  { id: 'mtv-41', title: 'Indie Dreamy', description: 'Soft visuals', thumbnail: getThumbnail(0), prompt: 'Dreamy indie aesthetic, super 8 film look, flowers, soft focus, nostalgic', tags: ['indie', 'dreamy', 'nostalgic', 'soft'] },
  { id: 'mtv-42', title: 'Lyric Video', description: 'Animated lyrics with motion', thumbnail: getThumbnail(1), prompt: 'Kinetic typography animation, words flowing and dancing, modern minimal design, smooth transitions', tags: ['lyrics', 'typography', 'animation', 'minimal'] },
  { id: 'mtv-43', title: 'Concert Ambiance', description: 'Live performance atmosphere', thumbnail: getThumbnail(2), prompt: 'Concert stage with dramatic lighting, crowd silhouettes, smoke effects, energetic atmosphere', tags: ['concert', 'live', 'crowd', 'energy'] },
  { id: 'mtv-44', title: 'Meditation Music', description: 'Zen visuals', thumbnail: getThumbnail(3), prompt: 'Meditation visuals, flowing water, lotus flowers, peaceful nature, spiritual serenity', tags: ['meditation', 'zen', 'peaceful', 'spiritual'] },
  { id: 'mtv-45', title: 'Punk Rock', description: 'Raw energy', thumbnail: getThumbnail(4), prompt: 'Punk rock show, DIY venue, crowd energy, raw performance, rebellion spirit', tags: ['punk', 'raw', 'energy', 'diy'] },
  { id: 'mtv-46', title: 'Funk Groove', description: 'Retro disco', thumbnail: getThumbnail(5), prompt: 'Funk music party, disco ball, colorful 70s outfits, dancing, good vibes', tags: ['funk', 'disco', '70s', 'groove'] },
  { id: 'mtv-47', title: 'Reggaeton Club', description: 'Latin urban', thumbnail: getThumbnail(6), prompt: 'Reggaeton club night, urban Latin vibes, dancing couples, neon lights, heat', tags: ['reggaeton', 'latin', 'club', 'urban'] },
  { id: 'mtv-48', title: 'Celtic Spirit', description: 'Irish traditional', thumbnail: getThumbnail(7), prompt: 'Irish music session, pub setting, fiddles and flutes, green rolling hills, culture', tags: ['celtic', 'irish', 'traditional', 'pub'] },
  { id: 'mtv-49', title: 'Ska Swing', description: 'Upbeat brass', thumbnail: getThumbnail(8), prompt: 'Ska band performing, checkered patterns, brass section, energetic skanking', tags: ['ska', 'brass', 'upbeat', 'dance'] },
  { id: 'mtv-50', title: 'New Age Healing', description: 'Spiritual sounds', thumbnail: getThumbnail(9), prompt: 'Crystal singing bowls, healing energy, soft light, nature elements, tranquility', tags: ['new age', 'healing', 'spiritual', 'tranquil'] },
];

export const articleToVideoExamples: VideoExample[] = [
  // News & Current Events (15)
  { id: 'atv-1', title: 'Breaking Story', description: 'Urgent news update', thumbnail: getThumbnail(0), prompt: 'Breaking news style, red banner, serious tone, reporter setting, urgent graphics', tags: ['breaking', 'news', 'urgent', 'reporter'] },
  { id: 'atv-2', title: 'News Summary', description: 'Breaking news style video', thumbnail: getThumbnail(1), prompt: 'Professional news broadcast style, clean graphics, headline animations, authoritative tone', tags: ['news', 'summary', 'broadcast', 'professional'] },
  { id: 'atv-3', title: 'Political Analysis', description: 'Current events', thumbnail: getThumbnail(2), prompt: 'Political news format, capitol building, serious tone, analysis graphics, expert panels', tags: ['politics', 'analysis', 'current events', 'serious'] },
  { id: 'atv-4', title: 'World Report', description: 'International news', thumbnail: getThumbnail(3), prompt: 'International news style, world map, multiple locations, correspondent reports', tags: ['world', 'international', 'global', 'news'] },
  { id: 'atv-5', title: 'Local News', description: 'Community stories', thumbnail: getThumbnail(4), prompt: 'Local news format, community focus, neighborhood shots, friendly anchors', tags: ['local', 'community', 'neighborhood', 'news'] },
  { id: 'atv-6', title: 'Investigative Report', description: 'Deep journalism', thumbnail: getThumbnail(5), prompt: 'Investigative journalism style, documents, shadowy interviews, reveal moments', tags: ['investigative', 'journalism', 'deep', 'expose'] },
  { id: 'atv-7', title: 'Opinion Piece', description: 'Editorial content', thumbnail: getThumbnail(6), prompt: 'Editorial style video, thoughtful pacing, considered arguments, perspective sharing', tags: ['opinion', 'editorial', 'perspective', 'thought'] },
  { id: 'atv-8', title: 'Weather Report', description: 'Forecast presentation', thumbnail: getThumbnail(7), prompt: 'Weather broadcast style, maps, forecasts, meteorologist presenting, climate data', tags: ['weather', 'forecast', 'climate', 'broadcast'] },
  { id: 'atv-9', title: 'Economic Update', description: 'Financial news', thumbnail: getThumbnail(8), prompt: 'Financial news style, stock tickers, market graphs, expert commentary', tags: ['economic', 'financial', 'markets', 'money'] },
  { id: 'atv-10', title: 'Science News', description: 'Discovery announcements', thumbnail: getThumbnail(9), prompt: 'Science news format, laboratory footage, research visualization, breakthrough announcements', tags: ['science', 'discovery', 'research', 'innovation'] },
  { id: 'atv-11', title: 'Technology Update', description: 'Tech industry news', thumbnail: getThumbnail(10), prompt: 'Tech news style, product reveals, Silicon Valley, innovation focus', tags: ['technology', 'tech', 'innovation', 'industry'] },
  { id: 'atv-12', title: 'Sports Headlines', description: 'Athletic news', thumbnail: getThumbnail(11), prompt: 'Sports news format, highlights, scores, athlete interviews, stadium shots', tags: ['sports', 'headlines', 'athletic', 'scores'] },
  { id: 'atv-13', title: 'Entertainment News', description: 'Celebrity update', thumbnail: getThumbnail(12), prompt: 'Entertainment news format, red carpet, celebrity style, glamour, Hollywood', tags: ['entertainment', 'celebrity', 'hollywood', 'glamour'] },
  { id: 'atv-14', title: 'Health Alert', description: 'Medical news', thumbnail: getThumbnail(13), prompt: 'Health news format, medical graphics, expert interviews, public health focus', tags: ['health', 'medical', 'alert', 'wellness'] },
  { id: 'atv-15', title: 'Crisis Coverage', description: 'Emergency reporting', thumbnail: getThumbnail(14), prompt: 'Crisis news coverage, on-location reporting, emergency responders, developing story', tags: ['crisis', 'emergency', 'coverage', 'urgent'] },
  
  // Lifestyle & Feature (20)
  { id: 'atv-16', title: 'Health Tips', description: 'Wellness content', thumbnail: getThumbnail(15), prompt: 'Health and wellness aesthetic, bright colors, active lifestyle, positive energy', tags: ['health', 'wellness', 'tips', 'lifestyle'] },
  { id: 'atv-17', title: 'Finance Report', description: 'Market analysis', thumbnail: getThumbnail(16), prompt: 'Financial news style, stock charts, numbers, professional graphics, data visualization', tags: ['finance', 'market', 'analysis', 'data'] },
  { id: 'atv-18', title: 'Travel Guide', description: 'Destination feature', thumbnail: getThumbnail(17), prompt: 'Travel content style, beautiful destinations, adventure, wanderlust aesthetic, exploration', tags: ['travel', 'destination', 'adventure', 'explore'] },
  { id: 'atv-19', title: 'Food Feature', description: 'Culinary story', thumbnail: getThumbnail(18), prompt: 'Food magazine style, delicious dishes, cooking process, appetizing visuals, chef', tags: ['food', 'culinary', 'cooking', 'delicious'] },
  { id: 'atv-20', title: 'Fashion Trend', description: 'Style report', thumbnail: getThumbnail(19), prompt: 'Fashion editorial style, runway looks, trendy aesthetic, high fashion, models', tags: ['fashion', 'trend', 'style', 'runway'] },
  { id: 'atv-21', title: 'Real Estate', description: 'Property feature', thumbnail: getThumbnail(20), prompt: 'Real estate listing style, beautiful homes, interior design, luxury properties', tags: ['real estate', 'property', 'home', 'luxury'] },
  { id: 'atv-22', title: 'Automotive Review', description: 'Car feature', thumbnail: getThumbnail(21), prompt: 'Automotive journalism style, car showcase, driving shots, sleek design, speed', tags: ['automotive', 'car', 'review', 'driving'] },
  { id: 'atv-23', title: 'Blog Post Video', description: 'Personal blog content', thumbnail: getThumbnail(22), prompt: 'Cozy lifestyle aesthetic, soft lighting, personal storytelling visuals, authentic feel', tags: ['blog', 'personal', 'lifestyle', 'authentic'] },
  { id: 'atv-24', title: 'Tech Review', description: 'Tech product breakdown', thumbnail: getThumbnail(23), prompt: 'Modern tech review style, clean product shots, animated specifications, professional', tags: ['tech', 'review', 'product', 'gadget'] },
  { id: 'atv-25', title: 'Art Exhibition', description: 'Cultural review', thumbnail: getThumbnail(24), prompt: 'Art world coverage, gallery setting, paintings, creative atmosphere, museum', tags: ['art', 'exhibition', 'cultural', 'gallery'] },
  { id: 'atv-26', title: 'Music Review', description: 'Album coverage', thumbnail: getThumbnail(25), prompt: 'Music journalism style, album art, artist shots, sound visualization, reviews', tags: ['music', 'album', 'review', 'artist'] },
  { id: 'atv-27', title: 'Gaming News', description: 'Industry update', thumbnail: getThumbnail(26), prompt: 'Gaming news format, gameplay footage, esports, gaming culture, releases', tags: ['gaming', 'esports', 'industry', 'games'] },
  { id: 'atv-28', title: 'Parenting Tips', description: 'Family content', thumbnail: getThumbnail(27), prompt: 'Family-friendly style, happy children, warm lighting, helpful tips, parenting', tags: ['parenting', 'family', 'children', 'tips'] },
  { id: 'atv-29', title: 'DIY Tutorial', description: 'How-to guide', thumbnail: getThumbnail(28), prompt: 'DIY content style, step-by-step visuals, crafting, maker aesthetic, hands-on', tags: ['diy', 'tutorial', 'craft', 'howto'] },
  { id: 'atv-30', title: 'Pet Feature', description: 'Animal story', thumbnail: getThumbnail(29), prompt: 'Pet content style, cute animals, heartwarming moments, playful, adorable', tags: ['pet', 'animals', 'cute', 'heartwarming'] },
  { id: 'atv-31', title: 'Fitness Guide', description: 'Workout content', thumbnail: getThumbnail(30), prompt: 'Fitness content style, gym setting, exercise demonstrations, motivation, health', tags: ['fitness', 'workout', 'gym', 'health'] },
  { id: 'atv-32', title: 'Beauty Tutorial', description: 'Makeup tips', thumbnail: getThumbnail(31), prompt: 'Beauty content aesthetic, makeup application, skincare, glamorous, how-to', tags: ['beauty', 'makeup', 'skincare', 'glamour'] },
  { id: 'atv-33', title: 'History Feature', description: 'Historical content', thumbnail: getThumbnail(32), prompt: 'Historical documentary style, archival footage, dramatic narration, time period', tags: ['history', 'documentary', 'archival', 'past'] },
  { id: 'atv-34', title: 'Space News', description: 'Astronomy update', thumbnail: getThumbnail(33), prompt: 'Space news format, telescopes, planets, cosmic discoveries, NASA footage', tags: ['space', 'astronomy', 'cosmic', 'discovery'] },
  { id: 'atv-35', title: 'Legal Explainer', description: 'Law content', thumbnail: getThumbnail(34), prompt: 'Legal content style, courtroom, documents, professional explanation, law', tags: ['legal', 'law', 'explainer', 'courtroom'] },
  
  // Business & Industry (15)
  { id: 'atv-36', title: 'Startup Story', description: 'Entrepreneur profile', thumbnail: getThumbnail(35), prompt: 'Startup culture aesthetic, innovation, young founders, disruption, Silicon Valley', tags: ['startup', 'entrepreneur', 'innovation', 'business'] },
  { id: 'atv-37', title: 'Business Profile', description: 'Company feature', thumbnail: getThumbnail(36), prompt: 'Business journalism style, corporate office, professional, success story, CEO', tags: ['business', 'corporate', 'profile', 'success'] },
  { id: 'atv-38', title: 'Industry Insight', description: 'Sector analysis', thumbnail: getThumbnail(37), prompt: 'Industry analysis style, expert interviews, data charts, sector deep-dive', tags: ['industry', 'analysis', 'insight', 'sector'] },
  { id: 'atv-39', title: 'Market Trends', description: 'Consumer insights', thumbnail: getThumbnail(38), prompt: 'Market research presentation, consumer data, trend visualization, retail focus', tags: ['market', 'trends', 'consumer', 'retail'] },
  { id: 'atv-40', title: 'Leadership Profile', description: 'Executive feature', thumbnail: getThumbnail(39), prompt: 'Executive profile style, boardroom, leadership moments, corporate success', tags: ['leadership', 'executive', 'profile', 'corporate'] },
  { id: 'atv-41', title: 'Innovation Story', description: 'R&D feature', thumbnail: getThumbnail(0), prompt: 'Innovation documentary, research labs, prototypes, breakthrough moments', tags: ['innovation', 'research', 'breakthrough', 'technology'] },
  { id: 'atv-42', title: 'Sustainability Report', description: 'Green business', thumbnail: getThumbnail(1), prompt: 'Sustainability content, green initiatives, eco-friendly, corporate responsibility', tags: ['sustainability', 'green', 'eco', 'csr'] },
  { id: 'atv-43', title: 'Workforce Story', description: 'Employee spotlight', thumbnail: getThumbnail(2), prompt: 'Employee story format, workplace culture, diverse team, human interest', tags: ['workforce', 'employee', 'culture', 'team'] },
  { id: 'atv-44', title: 'Supply Chain', description: 'Logistics feature', thumbnail: getThumbnail(3), prompt: 'Supply chain documentary, warehouses, shipping, global logistics, operations', tags: ['supply chain', 'logistics', 'operations', 'global'] },
  { id: 'atv-45', title: 'Digital Transform', description: 'Tech adoption', thumbnail: getThumbnail(4), prompt: 'Digital transformation story, technology adoption, modernization, change management', tags: ['digital', 'transformation', 'tech', 'change'] },
  { id: 'atv-46', title: 'Merger News', description: 'Corporate deals', thumbnail: getThumbnail(5), prompt: 'M&A news format, corporate handshakes, deal announcements, business combination', tags: ['merger', 'acquisition', 'corporate', 'deal'] },
  { id: 'atv-47', title: 'Retail Trends', description: 'Shopping insights', thumbnail: getThumbnail(6), prompt: 'Retail trend coverage, stores, consumer behavior, shopping experience', tags: ['retail', 'shopping', 'consumer', 'trends'] },
  { id: 'atv-48', title: 'Construction Update', description: 'Building project', thumbnail: getThumbnail(7), prompt: 'Construction progress, building sites, cranes, architectural renders, development', tags: ['construction', 'building', 'development', 'project'] },
  { id: 'atv-49', title: 'Agriculture Report', description: 'Farming feature', thumbnail: getThumbnail(8), prompt: 'Agricultural content, farms, harvest, sustainable farming, food production', tags: ['agriculture', 'farming', 'harvest', 'food'] },
  { id: 'atv-50', title: 'Education Story', description: 'Learning feature', thumbnail: getThumbnail(9), prompt: 'Educational content style, classroom, books, knowledge sharing, students', tags: ['education', 'learning', 'school', 'students'] },
];

export const audioVideoToVideoExamples: VideoExample[] = [
  // Professional & Corporate (15)
  { id: 'avv-1', title: 'Podcast Clip', description: 'Turn podcast into video', thumbnail: getThumbnail(0), prompt: 'Podcast studio visualization, waveform animation, speaker avatars, engaging captions', tags: ['podcast', 'audio', 'waveform', 'clip'] },
  { id: 'avv-2', title: 'Interview Edit', description: 'Talking head enhancement', thumbnail: getThumbnail(1), prompt: 'Professional interview setup, clean background, subtle graphics, lower thirds', tags: ['interview', 'talking head', 'professional', 'edit'] },
  { id: 'avv-3', title: 'Webinar Recap', description: 'Online event summary', thumbnail: getThumbnail(2), prompt: 'Webinar recording style, speaker presentation, slide integration, highlights', tags: ['webinar', 'recap', 'presentation', 'online'] },
  { id: 'avv-4', title: 'Speech Highlight', description: 'Keynote moments', thumbnail: getThumbnail(3), prompt: 'Conference keynote style, stage setting, audience reaction, powerful moments', tags: ['speech', 'keynote', 'conference', 'highlight'] },
  { id: 'avv-5', title: 'Meeting Summary', description: 'Recording highlights', thumbnail: getThumbnail(4), prompt: 'Meeting recording style, key points highlighted, professional, action items', tags: ['meeting', 'summary', 'corporate', 'highlights'] },
  { id: 'avv-6', title: 'Training Video', description: 'Educational edit', thumbnail: getThumbnail(5), prompt: 'Corporate training style, clear explanations, visual aids, professional tone', tags: ['training', 'corporate', 'educational', 'learning'] },
  { id: 'avv-7', title: 'Zoom Recording', description: 'Video call', thumbnail: getThumbnail(6), prompt: 'Video conference recording, multiple participants, transitions, polished', tags: ['zoom', 'video call', 'conference', 'remote'] },
  { id: 'avv-8', title: 'Sales Call', description: 'Demo recording', thumbnail: getThumbnail(7), prompt: 'Sales demo recording, product showcase, customer conversation, highlights', tags: ['sales', 'demo', 'call', 'product'] },
  { id: 'avv-9', title: 'Presentation Polish', description: 'Slide enhancement', thumbnail: getThumbnail(8), prompt: 'PowerPoint recording enhanced, smooth transitions, animations, voiceover sync', tags: ['presentation', 'slides', 'polish', 'enhance'] },
  { id: 'avv-10', title: 'Town Hall Edit', description: 'All-hands meeting', thumbnail: getThumbnail(9), prompt: 'Town hall meeting recording, executive address, Q&A highlights, company update', tags: ['town hall', 'all hands', 'company', 'meeting'] },
  { id: 'avv-11', title: 'Panel Discussion', description: 'Multi-speaker edit', thumbnail: getThumbnail(10), prompt: 'Panel discussion format, multiple speakers, debate style, topic exploration', tags: ['panel', 'discussion', 'speakers', 'debate'] },
  { id: 'avv-12', title: 'Workshop Recording', description: 'Educational session', thumbnail: getThumbnail(11), prompt: 'Workshop recording, hands-on learning, instructor guidance, participant engagement', tags: ['workshop', 'educational', 'hands-on', 'learning'] },
  { id: 'avv-13', title: 'Quarterly Review', description: 'Business update', thumbnail: getThumbnail(12), prompt: 'Quarterly business review, charts and graphs, performance metrics, executive summary', tags: ['quarterly', 'review', 'business', 'metrics'] },
  { id: 'avv-14', title: 'Product Demo', description: 'Software walkthrough', thumbnail: getThumbnail(13), prompt: 'Software demo recording, screen capture, feature highlights, user interface', tags: ['product', 'demo', 'software', 'walkthrough'] },
  { id: 'avv-15', title: 'Client Testimonial', description: 'Customer story', thumbnail: getThumbnail(14), prompt: 'Customer testimonial recording, sincere delivery, success story, brand impact', tags: ['testimonial', 'customer', 'story', 'success'] },
  
  // Content Creator (15)
  { id: 'avv-16', title: 'Stream Highlight', description: 'Gaming moments', thumbnail: getThumbnail(15), prompt: 'Streaming highlight reel, gaming moments, chat overlay, epic plays', tags: ['stream', 'gaming', 'highlight', 'twitch'] },
  { id: 'avv-17', title: 'YouTube Edit', description: 'Creator content', thumbnail: getThumbnail(16), prompt: 'YouTube video editing, jump cuts, b-roll integration, engaging pacing', tags: ['youtube', 'creator', 'edit', 'content'] },
  { id: 'avv-18', title: 'TikTok Compile', description: 'Short-form edit', thumbnail: getThumbnail(17), prompt: 'TikTok compilation, vertical format, trending sounds, engaging hooks', tags: ['tiktok', 'short form', 'viral', 'compile'] },
  { id: 'avv-19', title: 'Reaction Video', description: 'Commentary edit', thumbnail: getThumbnail(18), prompt: 'Reaction video format, split screen, commentary, genuine responses', tags: ['reaction', 'commentary', 'creator', 'response'] },
  { id: 'avv-20', title: 'Travel Vlog', description: 'Trip footage', thumbnail: getThumbnail(19), prompt: 'Travel vlog style, destination highlights, adventure moments, personal narration', tags: ['travel', 'vlog', 'adventure', 'destination'] },
  { id: 'avv-21', title: 'Tutorial Enhancement', description: 'Screen recording upgrade', thumbnail: getThumbnail(20), prompt: 'Polished tutorial style, smooth zooms, callout graphics, clear explanations', tags: ['tutorial', 'screen recording', 'howto', 'enhance'] },
  { id: 'avv-22', title: 'ASMR Edit', description: 'Relaxation content', thumbnail: getThumbnail(21), prompt: 'ASMR video enhancement, audio clarity, relaxing visuals, trigger moments', tags: ['asmr', 'relaxation', 'audio', 'trigger'] },
  { id: 'avv-23', title: 'Cooking Show', description: 'Recipe video', thumbnail: getThumbnail(22), prompt: 'Cooking video edit, recipe steps, ingredient shots, final dish reveal', tags: ['cooking', 'recipe', 'food', 'tutorial'] },
  { id: 'avv-24', title: 'Fitness Video', description: 'Workout edit', thumbnail: getThumbnail(23), prompt: 'Fitness video production, exercise demonstrations, timer overlays, motivation', tags: ['fitness', 'workout', 'exercise', 'health'] },
  { id: 'avv-25', title: 'Music Cover', description: 'Performance edit', thumbnail: getThumbnail(24), prompt: 'Music cover video, multi-angle performance, audio sync, artistic presentation', tags: ['music', 'cover', 'performance', 'artist'] },
  { id: 'avv-26', title: 'Book Review', description: 'Literary content', thumbnail: getThumbnail(25), prompt: 'Book review format, reading excerpts, analysis, recommendation style', tags: ['book', 'review', 'literary', 'reading'] },
  { id: 'avv-27', title: 'Unboxing Edit', description: 'Product reveal', thumbnail: getThumbnail(26), prompt: 'Unboxing video style, package reveal, product examination, first impressions', tags: ['unboxing', 'product', 'reveal', 'review'] },
  { id: 'avv-28', title: 'Challenge Video', description: 'Trend content', thumbnail: getThumbnail(27), prompt: 'Challenge video format, trending content, reactions, entertainment value', tags: ['challenge', 'trend', 'viral', 'entertainment'] },
  { id: 'avv-29', title: 'Behind Scenes', description: 'Making-of content', thumbnail: getThumbnail(28), prompt: 'Behind the scenes footage, production process, candid moments, authentic', tags: ['behind scenes', 'making of', 'production', 'candid'] },
  { id: 'avv-30', title: 'Q&A Session', description: 'Audience interaction', thumbnail: getThumbnail(29), prompt: 'Q&A video format, audience questions, personal answers, community engagement', tags: ['qa', 'audience', 'community', 'interaction'] },
  
  // Personal & Events (20)
  { id: 'avv-31', title: 'Wedding Film', description: 'Ceremony footage', thumbnail: getThumbnail(30), prompt: 'Wedding video enhancement, romantic editing, ceremony highlights, emotional moments', tags: ['wedding', 'ceremony', 'romantic', 'event'] },
  { id: 'avv-32', title: 'Baby Moments', description: 'Family memories', thumbnail: getThumbnail(31), prompt: 'Baby video compilation, cute moments, milestone highlights, family love', tags: ['baby', 'family', 'moments', 'memories'] },
  { id: 'avv-33', title: 'Pet Videos', description: 'Animal compilation', thumbnail: getThumbnail(32), prompt: 'Pet video compilation, funny moments, cute animals, heartwarming', tags: ['pet', 'animals', 'cute', 'funny'] },
  { id: 'avv-34', title: 'Birthday Montage', description: 'Celebration edit', thumbnail: getThumbnail(33), prompt: 'Birthday video montage, celebration moments, well-wishes, party highlights', tags: ['birthday', 'celebration', 'party', 'montage'] },
  { id: 'avv-35', title: 'Graduation Video', description: 'Academic milestone', thumbnail: getThumbnail(34), prompt: 'Graduation ceremony highlights, cap toss, speeches, proud moments', tags: ['graduation', 'academic', 'milestone', 'ceremony'] },
  { id: 'avv-36', title: 'Anniversary Film', description: 'Love story', thumbnail: getThumbnail(35), prompt: 'Anniversary video, relationship timeline, romantic moments, journey together', tags: ['anniversary', 'love', 'relationship', 'romantic'] },
  { id: 'avv-37', title: 'Vacation Memories', description: 'Trip compilation', thumbnail: getThumbnail(36), prompt: 'Vacation video edit, travel highlights, adventure moments, family fun', tags: ['vacation', 'travel', 'memories', 'family'] },
  { id: 'avv-38', title: 'Sports Highlights', description: 'Game footage', thumbnail: getThumbnail(37), prompt: 'Sports highlight reel, best plays, game moments, athletic achievement', tags: ['sports', 'highlights', 'game', 'athletic'] },
  { id: 'avv-39', title: 'Concert Footage', description: 'Live music edit', thumbnail: getThumbnail(38), prompt: 'Concert video edit, live performance, crowd shots, musical moments', tags: ['concert', 'live music', 'performance', 'event'] },
  { id: 'avv-40', title: 'Home Video', description: 'Personal footage', thumbnail: getThumbnail(39), prompt: 'Home video enhancement, family moments, nostalgic feel, memory preservation', tags: ['home video', 'family', 'nostalgic', 'memories'] },
  { id: 'avv-41', title: 'Drone Footage', description: 'Aerial enhancement', thumbnail: getThumbnail(0), prompt: 'Drone footage polish, smooth stabilization, color grade, cinematic aerial', tags: ['drone', 'aerial', 'cinematic', 'stabilization'] },
  { id: 'avv-42', title: 'GoPro Adventure', description: 'Action camera', thumbnail: getThumbnail(1), prompt: 'Action camera footage, adventure sports, dynamic editing, first-person', tags: ['gopro', 'action', 'adventure', 'sports'] },
  { id: 'avv-43', title: 'Documentary Clip', description: 'Film excerpt', thumbnail: getThumbnail(2), prompt: 'Documentary style, cinematic quality, b-roll footage integration, storytelling', tags: ['documentary', 'film', 'cinematic', 'story'] },
  { id: 'avv-44', title: 'Music Performance', description: 'Live recording', thumbnail: getThumbnail(3), prompt: 'Live music recording, concert quality, stage lighting, performance energy', tags: ['music', 'performance', 'live', 'concert'] },
  { id: 'avv-45', title: 'Comedy Set', description: 'Stand-up recording', thumbnail: getThumbnail(4), prompt: 'Comedy club recording, spotlight, audience laughter, timing emphasis', tags: ['comedy', 'standup', 'performance', 'humor'] },
  { id: 'avv-46', title: 'Lecture Recording', description: 'Educational content', thumbnail: getThumbnail(5), prompt: 'Lecture hall style, educational graphics, student engagement, knowledge sharing', tags: ['lecture', 'education', 'academic', 'learning'] },
  { id: 'avv-47', title: 'Sermon Clip', description: 'Religious content', thumbnail: getThumbnail(6), prompt: 'Church recording style, spiritual atmosphere, congregation, meaningful message', tags: ['sermon', 'church', 'spiritual', 'religious'] },
  { id: 'avv-48', title: 'Dance Performance', description: 'Choreography video', thumbnail: getThumbnail(7), prompt: 'Dance video edit, choreography showcase, multi-angle, rhythm emphasis', tags: ['dance', 'choreography', 'performance', 'movement'] },
  { id: 'avv-49', title: 'Theater Recording', description: 'Stage performance', thumbnail: getThumbnail(8), prompt: 'Theater recording, stage performance, dramatic lighting, live audience', tags: ['theater', 'stage', 'drama', 'performance'] },
  { id: 'avv-50', title: 'Oral History', description: 'Interview preservation', thumbnail: getThumbnail(9), prompt: 'Oral history interview, elder wisdom, storytelling, memory preservation', tags: ['oral history', 'interview', 'preservation', 'memory'] },
];

export const talkingAvatarExamples: VideoExample[] = [
  // Business & Professional (15)
  { id: 'ta-1', title: 'Professional Presenter', description: 'Business presentation style', thumbnail: getThumbnail(0), prompt: 'Professional business presenter, clean background, confident expression, corporate attire', tags: ['professional', 'business', 'presenter', 'corporate'] },
  { id: 'ta-2', title: 'CEO Message', description: 'Executive communication', thumbnail: getThumbnail(1), prompt: 'CEO avatar, corner office background, authoritative presence, leadership', tags: ['ceo', 'executive', 'leadership', 'message'] },
  { id: 'ta-3', title: 'HR Representative', description: 'Employee communication', thumbnail: getThumbnail(2), prompt: 'Friendly HR person, office setting, approachable demeanor, welcoming', tags: ['hr', 'employee', 'friendly', 'corporate'] },
  { id: 'ta-4', title: 'Sales Expert', description: 'Product pitch', thumbnail: getThumbnail(3), prompt: 'Dynamic sales avatar, product background, persuasive energy, confident', tags: ['sales', 'pitch', 'dynamic', 'persuasive'] },
  { id: 'ta-5', title: 'Financial Advisor', description: 'Investment tips', thumbnail: getThumbnail(4), prompt: 'Finance expert, office setting, trustworthy appearance, professional', tags: ['finance', 'advisor', 'investment', 'trustworthy'] },
  { id: 'ta-6', title: 'Customer Support', description: 'Help desk', thumbnail: getThumbnail(5), prompt: 'Friendly support agent, helpdesk background, patient expression, helpful', tags: ['support', 'customer service', 'friendly', 'helpful'] },
  { id: 'ta-7', title: 'Real Estate Agent', description: 'Property tours', thumbnail: getThumbnail(6), prompt: 'Real estate professional, home background, friendly smile, trustworthy', tags: ['real estate', 'agent', 'property', 'professional'] },
  { id: 'ta-8', title: 'Marketing Director', description: 'Campaign presentation', thumbnail: getThumbnail(7), prompt: 'Marketing professional, creative office, enthusiastic energy, strategic', tags: ['marketing', 'director', 'creative', 'strategic'] },
  { id: 'ta-9', title: 'Legal Advisor', description: 'Legal content', thumbnail: getThumbnail(8), prompt: 'Professional lawyer avatar, law office background, serious expertise', tags: ['legal', 'lawyer', 'advisor', 'professional'] },
  { id: 'ta-10', title: 'IT Specialist', description: 'Tech support', thumbnail: getThumbnail(9), prompt: 'IT professional, tech office, knowledgeable demeanor, helpful', tags: ['it', 'tech', 'specialist', 'support'] },
  { id: 'ta-11', title: 'Project Manager', description: 'Team updates', thumbnail: getThumbnail(10), prompt: 'Project manager avatar, collaborative office, organized presence, leader', tags: ['project', 'manager', 'team', 'leader'] },
  { id: 'ta-12', title: 'Recruiter', description: 'Job opportunities', thumbnail: getThumbnail(11), prompt: 'Friendly recruiter, modern office, approachable, career focused', tags: ['recruiter', 'hr', 'career', 'hiring'] },
  { id: 'ta-13', title: 'Consultant', description: 'Expert advice', thumbnail: getThumbnail(12), prompt: 'Business consultant, professional setting, insightful expression, expertise', tags: ['consultant', 'expert', 'advice', 'business'] },
  { id: 'ta-14', title: 'Account Manager', description: 'Client relations', thumbnail: getThumbnail(13), prompt: 'Account manager, client-focused, professional warmth, relationship builder', tags: ['account', 'manager', 'client', 'relationship'] },
  { id: 'ta-15', title: 'Startup Founder', description: 'Vision sharing', thumbnail: getThumbnail(14), prompt: 'Startup founder, casual professional, passionate, innovative energy', tags: ['startup', 'founder', 'entrepreneur', 'vision'] },
  
  // Education & Healthcare (15)
  { id: 'ta-16', title: 'Friendly Instructor', description: 'Educational teaching style', thumbnail: getThumbnail(15), prompt: 'Friendly teacher avatar, warm smile, casual professional look, welcoming presence', tags: ['teacher', 'instructor', 'education', 'friendly'] },
  { id: 'ta-17', title: 'Professor Lecture', description: 'Academic content', thumbnail: getThumbnail(16), prompt: 'University professor, lecture hall background, intellectual, scholarly', tags: ['professor', 'academic', 'university', 'lecture'] },
  { id: 'ta-18', title: 'Doctor Avatar', description: 'Medical information', thumbnail: getThumbnail(17), prompt: 'Medical professional, clinic setting, trustworthy appearance, white coat', tags: ['doctor', 'medical', 'healthcare', 'professional'] },
  { id: 'ta-19', title: 'Therapist Guide', description: 'Mental health', thumbnail: getThumbnail(18), prompt: 'Calming therapist avatar, peaceful office, empathetic expression, supportive', tags: ['therapist', 'mental health', 'calm', 'supportive'] },
  { id: 'ta-20', title: 'Nurse Educator', description: 'Patient care tips', thumbnail: getThumbnail(19), prompt: 'Nurse avatar, hospital setting, caring expression, medical expertise', tags: ['nurse', 'healthcare', 'caring', 'education'] },
  { id: 'ta-21', title: 'School Counselor', description: 'Student guidance', thumbnail: getThumbnail(20), prompt: 'School counselor, welcoming office, understanding expression, youth-focused', tags: ['counselor', 'school', 'guidance', 'student'] },
  { id: 'ta-22', title: 'Science Teacher', description: 'STEM education', thumbnail: getThumbnail(21), prompt: 'Science teacher, lab background, curious expression, experimental energy', tags: ['science', 'teacher', 'stem', 'education'] },
  { id: 'ta-23', title: 'Language Tutor', description: 'Learning languages', thumbnail: getThumbnail(22), prompt: 'Language tutor, international flags, friendly, multicultural', tags: ['language', 'tutor', 'learning', 'international'] },
  { id: 'ta-24', title: 'Pharmacist', description: 'Medication guidance', thumbnail: getThumbnail(23), prompt: 'Pharmacist avatar, pharmacy setting, helpful, healthcare professional', tags: ['pharmacist', 'pharmacy', 'medication', 'health'] },
  { id: 'ta-25', title: 'Life Coach', description: 'Personal development', thumbnail: getThumbnail(24), prompt: 'Inspirational coach, motivational background, positive energy, supportive', tags: ['life coach', 'motivation', 'personal', 'development'] },
  { id: 'ta-26', title: 'Librarian', description: 'Research assistance', thumbnail: getThumbnail(25), prompt: 'Librarian avatar, book-filled background, knowledgeable, helpful', tags: ['librarian', 'library', 'research', 'books'] },
  { id: 'ta-27', title: 'Dentist', description: 'Oral health tips', thumbnail: getThumbnail(26), prompt: 'Friendly dentist, dental office, reassuring smile, professional', tags: ['dentist', 'dental', 'health', 'oral care'] },
  { id: 'ta-28', title: 'Nutritionist', description: 'Diet advice', thumbnail: getThumbnail(27), prompt: 'Nutritionist avatar, healthy food background, wellness focused, expert', tags: ['nutritionist', 'diet', 'nutrition', 'wellness'] },
  { id: 'ta-29', title: 'Physical Therapist', description: 'Recovery guidance', thumbnail: getThumbnail(28), prompt: 'Physical therapist, gym setting, encouraging, rehabilitation focus', tags: ['physical therapy', 'recovery', 'health', 'exercise'] },
  { id: 'ta-30', title: 'Veterinarian', description: 'Pet health tips', thumbnail: getThumbnail(29), prompt: 'Veterinarian avatar, animal clinic, caring, pet-friendly', tags: ['vet', 'veterinarian', 'pets', 'animal health'] },
  
  // Entertainment & Lifestyle (20)
  { id: 'ta-31', title: 'Social Influencer', description: 'Casual social media style', thumbnail: getThumbnail(30), prompt: 'Young trendy influencer, vibrant background, energetic expression, social media aesthetic', tags: ['influencer', 'social media', 'trendy', 'energetic'] },
  { id: 'ta-32', title: 'Tech Reviewer', description: 'Product reviews', thumbnail: getThumbnail(31), prompt: 'Tech enthusiast avatar, gadget background, knowledgeable, excited about tech', tags: ['tech', 'reviewer', 'gadgets', 'enthusiast'] },
  { id: 'ta-33', title: 'Gaming Host', description: 'Entertainment content', thumbnail: getThumbnail(32), prompt: 'Gaming personality, setup background, enthusiastic, gamer culture', tags: ['gaming', 'host', 'streamer', 'entertainment'] },
  { id: 'ta-34', title: 'Fashion Advisor', description: 'Style tips', thumbnail: getThumbnail(33), prompt: 'Fashion expert avatar, boutique setting, stylish appearance, trend-aware', tags: ['fashion', 'style', 'advisor', 'trendy'] },
  { id: 'ta-35', title: 'Fitness Coach', description: 'Workout guidance', thumbnail: getThumbnail(34), prompt: 'Energetic fitness instructor, gym background, motivating presence, athletic', tags: ['fitness', 'coach', 'workout', 'motivation'] },
  { id: 'ta-36', title: 'Chef Instructor', description: 'Cooking lessons', thumbnail: getThumbnail(35), prompt: 'Chef avatar, kitchen setting, culinary expertise, friendly teaching', tags: ['chef', 'cooking', 'culinary', 'instructor'] },
  { id: 'ta-37', title: 'Yoga Instructor', description: 'Wellness content', thumbnail: getThumbnail(36), prompt: 'Peaceful yoga instructor, studio setting, calming presence, zen', tags: ['yoga', 'wellness', 'instructor', 'peaceful'] },
  { id: 'ta-38', title: 'News Anchor', description: 'News delivery', thumbnail: getThumbnail(37), prompt: 'Professional news anchor, studio setting, authoritative, credible', tags: ['news', 'anchor', 'broadcast', 'professional'] },
  { id: 'ta-39', title: 'Tour Guide', description: 'Travel content', thumbnail: getThumbnail(38), prompt: 'Enthusiastic tour guide, landmark background, informative, adventurous', tags: ['tour', 'guide', 'travel', 'adventure'] },
  { id: 'ta-40', title: 'DJ Host', description: 'Music content', thumbnail: getThumbnail(39), prompt: 'DJ personality, club background, energetic, music enthusiast', tags: ['dj', 'music', 'host', 'entertainment'] },
  { id: 'ta-41', title: 'Book Reviewer', description: 'Literary content', thumbnail: getThumbnail(0), prompt: 'Book enthusiast, library setting, thoughtful expression, well-read', tags: ['book', 'reviewer', 'literary', 'reading'] },
  { id: 'ta-42', title: 'Sports Analyst', description: 'Game commentary', thumbnail: getThumbnail(1), prompt: 'Sports expert, stadium background, passionate, athletic knowledge', tags: ['sports', 'analyst', 'commentary', 'expert'] },
  { id: 'ta-43', title: 'Artist Presenter', description: 'Creative content', thumbnail: getThumbnail(2), prompt: 'Artist avatar, studio background, creative energy, artistic', tags: ['artist', 'creative', 'studio', 'presenter'] },
  { id: 'ta-44', title: 'Musician Host', description: 'Music education', thumbnail: getThumbnail(3), prompt: 'Musician avatar, instrument background, talented, music educator', tags: ['musician', 'music', 'education', 'host'] },
  { id: 'ta-45', title: 'Comedian Host', description: 'Entertainment', thumbnail: getThumbnail(4), prompt: 'Funny personality, comedy club backdrop, humorous expression, engaging', tags: ['comedian', 'comedy', 'entertainment', 'funny'] },
  { id: 'ta-46', title: 'Historian Narrator', description: 'History content', thumbnail: getThumbnail(5), prompt: 'Historian avatar, museum background, scholarly, storytelling', tags: ['historian', 'history', 'narrator', 'scholar'] },
  { id: 'ta-47', title: 'Scientist Explainer', description: 'Science content', thumbnail: getThumbnail(6), prompt: 'Scientist avatar, lab setting, intelligent, curious', tags: ['scientist', 'science', 'explainer', 'research'] },
  { id: 'ta-48', title: 'Mindfulness Guide', description: 'Meditation content', thumbnail: getThumbnail(7), prompt: 'Mindfulness instructor, zen garden, serene expression, calming voice', tags: ['mindfulness', 'meditation', 'guide', 'calm'] },
  { id: 'ta-49', title: 'Parent Advisor', description: 'Family content', thumbnail: getThumbnail(8), prompt: 'Parent advisor, family home setting, warm, understanding', tags: ['parent', 'family', 'advisor', 'parenting'] },
  { id: 'ta-50', title: 'Gardening Expert', description: 'Plant care tips', thumbnail: getThumbnail(9), prompt: 'Gardening enthusiast, garden background, nature lover, knowledgeable', tags: ['gardening', 'plants', 'nature', 'expert'] },
];

export const allExamplesByCategory = {
  'prompt-to-video': promptToVideoExamples,
  'script-to-video': scriptToVideoExamples,
  'music-to-video': musicToVideoExamples,
  'article-to-video': articleToVideoExamples,
  'audio-video-to-video': audioVideoToVideoExamples,
  'talking-avatar': talkingAvatarExamples,
};

export const searchExamples = (
  examples: VideoExample[],
  query: string
): VideoExample[] => {
  if (!query.trim()) return examples;
  
  const lowerQuery = query.toLowerCase();
  
  return examples.filter(example => {
    const titleMatch = example.title.toLowerCase().includes(lowerQuery);
    const descriptionMatch = example.description.toLowerCase().includes(lowerQuery);
    const promptMatch = example.prompt?.toLowerCase().includes(lowerQuery) || false;
    const scriptMatch = example.script?.toLowerCase().includes(lowerQuery) || false;
    const tagMatch = example.tags?.some(tag => tag.toLowerCase().includes(lowerQuery)) || false;
    
    return titleMatch || descriptionMatch || promptMatch || scriptMatch || tagMatch;
  });
};
