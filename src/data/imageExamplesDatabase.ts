// Extensive image examples database organized by category
// Each category contains examples for comprehensive coverage

export interface ImageExample {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  prompt: string;
  tags?: string[];
}

const imageThumbnails = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1557683316-973673baf926?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1536300007881-7e482242baa5?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1502899576159-f224dc2349fa?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
];

const getImageThumbnail = (index: number) => imageThumbnails[index % imageThumbnails.length];

// Portrait & People
export const portraitExamples: ImageExample[] = [
  { id: 'img-p-1', title: 'Cinematic Portrait', description: 'Professional studio lighting portrait', thumbnail: getImageThumbnail(0), prompt: 'Cinematic portrait of a woman with dramatic studio lighting, soft shadows, professional headshot, shallow depth of field, 85mm lens', tags: ['portrait', 'cinematic', 'studio'] },
  { id: 'img-p-2', title: 'Cyberpunk Character', description: 'Futuristic neon-lit portrait', thumbnail: getImageThumbnail(1), prompt: 'Cyberpunk portrait, neon lights reflecting on face, futuristic city background, rain, blade runner aesthetic, hyper detailed', tags: ['cyberpunk', 'neon', 'futuristic'] },
  { id: 'img-p-3', title: 'Fashion Editorial', description: 'High fashion magazine style', thumbnail: getImageThumbnail(2), prompt: 'High fashion editorial portrait, Vogue magazine style, professional model, dramatic pose, avant-garde styling, studio lighting', tags: ['fashion', 'editorial', 'magazine'] },
  { id: 'img-p-4', title: 'Fantasy Character', description: 'Magical elf portrait', thumbnail: getImageThumbnail(3), prompt: 'Ethereal elf portrait, pointed ears, mystical forest background, magical glowing particles, fantasy art style, intricate details', tags: ['fantasy', 'elf', 'magical'] },
  { id: 'img-p-5', title: 'Vintage Portrait', description: '1920s glamour style', thumbnail: getImageThumbnail(4), prompt: 'Vintage 1920s glamour portrait, art deco styling, finger waves hairstyle, dramatic makeup, black and white with sepia tones', tags: ['vintage', '1920s', 'glamour'] },
  { id: 'img-p-6', title: 'Environmental Portrait', description: 'Person in natural setting', thumbnail: getImageThumbnail(5), prompt: 'Environmental portrait, person in golden wheat field at sunset, natural light, warm tones, lifestyle photography', tags: ['environmental', 'natural', 'sunset'] },
  { id: 'img-p-7', title: 'Anime Character', description: 'Japanese anime style', thumbnail: getImageThumbnail(6), prompt: 'Anime style portrait, expressive eyes, dynamic hair, vibrant colors, manga aesthetic, studio quality', tags: ['anime', 'manga', 'japanese'] },
  { id: 'img-p-8', title: 'Corporate Headshot', description: 'Professional business portrait', thumbnail: getImageThumbnail(7), prompt: 'Professional corporate headshot, confident expression, business attire, neutral background, LinkedIn profile quality', tags: ['corporate', 'business', 'professional'] },
];

// Landscape & Nature
export const landscapeExamples: ImageExample[] = [
  { id: 'img-l-1', title: 'Mountain Sunrise', description: 'Epic peaks at dawn', thumbnail: getImageThumbnail(4), prompt: 'Majestic mountain range at sunrise, golden light hitting snow-capped peaks, dramatic clouds, landscape photography, 4K ultra detailed', tags: ['mountain', 'sunrise', 'epic'] },
  { id: 'img-l-2', title: 'Tropical Paradise', description: 'Crystal clear beach', thumbnail: getImageThumbnail(5), prompt: 'Pristine tropical beach, crystal clear turquoise water, white sand, palm trees, paradise island, travel photography', tags: ['beach', 'tropical', 'paradise'] },
  { id: 'img-l-3', title: 'Enchanted Forest', description: 'Mystical woodland scene', thumbnail: getImageThumbnail(6), prompt: 'Enchanted forest with sunbeams filtering through ancient trees, moss-covered ground, magical atmosphere, fairy tale aesthetic', tags: ['forest', 'magical', 'nature'] },
  { id: 'img-l-4', title: 'Northern Lights', description: 'Aurora over snowy landscape', thumbnail: getImageThumbnail(7), prompt: 'Spectacular northern lights over frozen lake, vibrant green and purple aurora, stars, snow-covered mountains, long exposure', tags: ['aurora', 'arctic', 'night'] },
  { id: 'img-l-5', title: 'Desert Dunes', description: 'Golden sand formations', thumbnail: getImageThumbnail(8), prompt: 'Sahara desert sand dunes at golden hour, dramatic shadows, rippled patterns, vast empty landscape, minimalist composition', tags: ['desert', 'dunes', 'minimal'] },
  { id: 'img-l-6', title: 'Waterfall Paradise', description: 'Majestic cascading falls', thumbnail: getImageThumbnail(9), prompt: 'Majestic waterfall cascading into emerald pool, lush tropical vegetation, mist rising, long exposure silky water', tags: ['waterfall', 'tropical', 'nature'] },
  { id: 'img-l-7', title: 'Autumn Forest', description: 'Vibrant fall colors', thumbnail: getImageThumbnail(10), prompt: 'Autumn forest path with vibrant red, orange, and yellow leaves, misty morning, peaceful atmosphere, nature photography', tags: ['autumn', 'forest', 'colorful'] },
  { id: 'img-l-8', title: 'Volcanic Landscape', description: 'Dramatic lava formations', thumbnail: getImageThumbnail(11), prompt: 'Volcanic landscape with flowing lava, dramatic red glow, smoke rising, apocalyptic atmosphere, nature power', tags: ['volcano', 'lava', 'dramatic'] },
];

// Product & Commercial
export const productExamples: ImageExample[] = [
  { id: 'img-pr-1', title: 'Luxury Watch', description: 'High-end timepiece', thumbnail: getImageThumbnail(12), prompt: 'Luxury watch product photography, dramatic lighting, reflective surface, premium feel, commercial quality, clean background', tags: ['watch', 'luxury', 'product'] },
  { id: 'img-pr-2', title: 'Skincare Product', description: 'Beauty cosmetics shot', thumbnail: getImageThumbnail(13), prompt: 'Elegant skincare bottle with water droplets, soft studio lighting, minimalist composition, beauty product photography', tags: ['skincare', 'beauty', 'cosmetics'] },
  { id: 'img-pr-3', title: 'Food Photography', description: 'Gourmet dish presentation', thumbnail: getImageThumbnail(14), prompt: 'Gourmet food photography, beautifully plated dish, professional styling, appetizing presentation, restaurant quality', tags: ['food', 'gourmet', 'culinary'] },
  { id: 'img-pr-4', title: 'Sneaker Shot', description: 'Athletic footwear showcase', thumbnail: getImageThumbnail(15), prompt: 'Dynamic sneaker product shot, floating effect, dramatic lighting, urban background, streetwear aesthetic', tags: ['sneakers', 'footwear', 'fashion'] },
  { id: 'img-pr-5', title: 'Tech Gadget', description: 'Modern device showcase', thumbnail: getImageThumbnail(16), prompt: 'Sleek smartphone product photography, clean white background, professional studio lighting, tech aesthetic', tags: ['tech', 'gadget', 'minimal'] },
  { id: 'img-pr-6', title: 'Jewelry Display', description: 'Elegant accessories', thumbnail: getImageThumbnail(17), prompt: 'Elegant diamond ring on velvet surface, dramatic spotlight, sparkle effects, luxury jewelry photography', tags: ['jewelry', 'luxury', 'elegant'] },
  { id: 'img-pr-7', title: 'Beverage Shot', description: 'Refreshing drink photography', thumbnail: getImageThumbnail(18), prompt: 'Refreshing cocktail with ice, condensation drops, lime garnish, splash moment, commercial beverage photography', tags: ['beverage', 'drink', 'splash'] },
  { id: 'img-pr-8', title: 'Perfume Bottle', description: 'Luxury fragrance shot', thumbnail: getImageThumbnail(19), prompt: 'Luxury perfume bottle with light rays, golden reflections, elegant composition, high-end fragrance advertising', tags: ['perfume', 'luxury', 'fragrance'] },
];

// Abstract & Artistic
export const abstractExamples: ImageExample[] = [
  { id: 'img-a-1', title: 'Fluid Art', description: 'Flowing liquid colors', thumbnail: getImageThumbnail(10), prompt: 'Abstract fluid art with vibrant flowing colors, marble effect, smooth gradients, artistic composition, desktop wallpaper', tags: ['fluid', 'abstract', 'colorful'] },
  { id: 'img-a-2', title: 'Geometric Patterns', description: 'Modern 3D shapes', thumbnail: getImageThumbnail(11), prompt: 'Abstract geometric 3D shapes, metallic surfaces, soft shadows, minimalist design, modern art composition', tags: ['geometric', '3d', 'modern'] },
  { id: 'img-a-3', title: 'Neon Abstract', description: 'Glowing light forms', thumbnail: getImageThumbnail(12), prompt: 'Abstract neon light trails on dark background, vibrant colors, long exposure effect, futuristic aesthetic', tags: ['neon', 'abstract', 'futuristic'] },
  { id: 'img-a-4', title: 'Surreal Landscape', description: 'Dream-like scene', thumbnail: getImageThumbnail(13), prompt: 'Surrealist landscape with impossible geometry, Salvador Dali inspired, melting clocks, dream-like atmosphere', tags: ['surreal', 'dreamlike', 'art'] },
  { id: 'img-a-5', title: 'Digital Fractal', description: 'Infinite mathematical patterns', thumbnail: getImageThumbnail(14), prompt: 'Intricate fractal art, infinite patterns, vibrant psychedelic colors, mathematical beauty, desktop wallpaper', tags: ['fractal', 'mathematical', 'psychedelic'] },
  { id: 'img-a-6', title: 'Smoke Art', description: 'Colored smoke patterns', thumbnail: getImageThumbnail(15), prompt: 'Colorful smoke swirling in abstract patterns, dark background, artistic photography, elegant motion', tags: ['smoke', 'abstract', 'motion'] },
  { id: 'img-a-7', title: 'Ink Diffusion', description: 'Colors in water', thumbnail: getImageThumbnail(16), prompt: 'Colored ink diffusing in water, organic flowing shapes, high contrast, artistic macro photography', tags: ['ink', 'water', 'organic'] },
  { id: 'img-a-8', title: 'Generative Art', description: 'AI-created patterns', thumbnail: getImageThumbnail(17), prompt: 'Generative art with intricate patterns, algorithmic beauty, modern digital art, unique composition', tags: ['generative', 'digital', 'patterns'] },
];

// Architecture & Interior
export const architectureExamples: ImageExample[] = [
  { id: 'img-ar-1', title: 'Modern Architecture', description: 'Contemporary building design', thumbnail: getImageThumbnail(8), prompt: 'Stunning modern architecture, glass and steel building, dramatic angles, blue sky, architectural photography', tags: ['architecture', 'modern', 'building'] },
  { id: 'img-ar-2', title: 'Luxury Interior', description: 'High-end living space', thumbnail: getImageThumbnail(9), prompt: 'Luxurious modern living room interior, designer furniture, natural light, minimalist decor, interior design magazine', tags: ['interior', 'luxury', 'modern'] },
  { id: 'img-ar-3', title: 'Gothic Cathedral', description: 'Historical architecture', thumbnail: getImageThumbnail(10), prompt: 'Gothic cathedral interior, dramatic stained glass windows, light rays, ancient stone architecture, spiritual atmosphere', tags: ['cathedral', 'gothic', 'historical'] },
  { id: 'img-ar-4', title: 'Minimalist Space', description: 'Clean simple interior', thumbnail: getImageThumbnail(11), prompt: 'Minimalist interior design, white walls, simple furniture, natural materials, Japanese inspired, zen atmosphere', tags: ['minimalist', 'zen', 'simple'] },
  { id: 'img-ar-5', title: 'Futuristic Building', description: 'Sci-fi architecture', thumbnail: getImageThumbnail(12), prompt: 'Futuristic sci-fi architecture, curved organic shapes, glass surfaces, city of the future, concept art', tags: ['futuristic', 'scifi', 'concept'] },
  { id: 'img-ar-6', title: 'Cozy Cafe', description: 'Warm coffee shop interior', thumbnail: getImageThumbnail(13), prompt: 'Cozy coffee shop interior, warm lighting, exposed brick walls, vintage furniture, atmospheric photography', tags: ['cafe', 'cozy', 'vintage'] },
  { id: 'img-ar-7', title: 'Rooftop View', description: 'Urban skyline vista', thumbnail: getImageThumbnail(14), prompt: 'Penthouse rooftop terrace, city skyline view at sunset, modern outdoor furniture, luxury urban living', tags: ['rooftop', 'skyline', 'luxury'] },
  { id: 'img-ar-8', title: 'Industrial Loft', description: 'Urban converted space', thumbnail: getImageThumbnail(15), prompt: 'Industrial loft interior, exposed concrete and pipes, modern furniture contrast, urban living space', tags: ['industrial', 'loft', 'urban'] },
];

// Sci-Fi & Fantasy
export const scifiFantasyExamples: ImageExample[] = [
  { id: 'img-sf-1', title: 'Space Station', description: 'Orbital habitat view', thumbnail: getImageThumbnail(18), prompt: 'Space station orbiting Earth, detailed sci-fi design, stars in background, cinematic lighting, concept art', tags: ['space', 'scifi', 'station'] },
  { id: 'img-sf-2', title: 'Dragon Fantasy', description: 'Mythical creature', thumbnail: getImageThumbnail(19), prompt: 'Majestic dragon flying over medieval castle, fire breath, dramatic clouds, fantasy art, epic scale', tags: ['dragon', 'fantasy', 'epic'] },
  { id: 'img-sf-3', title: 'Alien Planet', description: 'Exotic world landscape', thumbnail: getImageThumbnail(0), prompt: 'Alien planet landscape, two moons in sky, exotic vegetation, strange rock formations, sci-fi exploration', tags: ['alien', 'planet', 'exploration'] },
  { id: 'img-sf-4', title: 'Cybernetic Being', description: 'Human-machine hybrid', thumbnail: getImageThumbnail(1), prompt: 'Cybernetic humanoid, detailed mechanical parts, glowing circuits, futuristic design, hyper realistic', tags: ['cyborg', 'cybernetic', 'futuristic'] },
  { id: 'img-sf-5', title: 'Enchanted Castle', description: 'Magical fortress', thumbnail: getImageThumbnail(2), prompt: 'Enchanted fairy tale castle, floating islands, magical aurora, fantasy kingdom, storybook illustration', tags: ['castle', 'magical', 'fairytale'] },
  { id: 'img-sf-6', title: 'Mech Warrior', description: 'Giant robot battle', thumbnail: getImageThumbnail(3), prompt: 'Giant mech warrior robot in battle pose, detailed armor, glowing weapons, destroyed city, epic action', tags: ['mech', 'robot', 'action'] },
  { id: 'img-sf-7', title: 'Underwater City', description: 'Submerged civilization', thumbnail: getImageThumbnail(4), prompt: 'Underwater futuristic city, glass domes, bioluminescent lights, sea creatures, atlantis inspired', tags: ['underwater', 'city', 'futuristic'] },
  { id: 'img-sf-8', title: 'Magic Portal', description: 'Dimensional gateway', thumbnail: getImageThumbnail(5), prompt: 'Glowing magical portal in ancient ruins, swirling energy, mystical symbols, fantasy adventure', tags: ['portal', 'magic', 'ruins'] },
];

export type ImageCategory = 
  | 'portrait'
  | 'landscape'
  | 'product'
  | 'abstract'
  | 'architecture'
  | 'scifi-fantasy';

export const imageCategoryLabels: Record<ImageCategory, string> = {
  'portrait': 'Portrait & People',
  'landscape': 'Landscape & Nature',
  'product': 'Product & Commercial',
  'abstract': 'Abstract & Artistic',
  'architecture': 'Architecture & Interior',
  'scifi-fantasy': 'Sci-Fi & Fantasy',
};

export const allImageExamplesByCategory: Record<ImageCategory, ImageExample[]> = {
  'portrait': portraitExamples,
  'landscape': landscapeExamples,
  'product': productExamples,
  'abstract': abstractExamples,
  'architecture': architectureExamples,
  'scifi-fantasy': scifiFantasyExamples,
};

export const searchImageExamples = (examples: ImageExample[], query: string): ImageExample[] => {
  const lowerQuery = query.toLowerCase();
  return examples.filter(example => 
    example.title.toLowerCase().includes(lowerQuery) ||
    example.description.toLowerCase().includes(lowerQuery) ||
    example.prompt.toLowerCase().includes(lowerQuery) ||
    (example.tags?.some(tag => tag.toLowerCase().includes(lowerQuery)) ?? false)
  );
};
