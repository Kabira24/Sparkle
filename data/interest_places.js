// ============================================================
// Interest-to-Places Instant Mapping Engine
// ============================================================
// Maps user interests to curated venue categories.
// Used for sub-10ms date suggestion generation — zero API calls.
// ============================================================

const interestMap = {
    // --- Food / Drink Interests ---
    coffee: "cafe",
    tea: "cafe",
    brunch: "cafe",
    food: "restaurant",
    dinner: "restaurant",
    lunch: "restaurant",
    pizza: "restaurant",
    sushi: "restaurant",
    biryani: "restaurant",
    chinese: "restaurant",
    italian: "restaurant",
    burgers: "restaurant",
    dessert: "cafe",
    wine: "bar",
    cocktails: "bar",
    drinks: "bar",

    // --- Nature / Outdoor ---
    nature: "park",
    hiking: "park",
    walking: "park",
    cycling: "park",
    running: "park",
    outdoors: "park",
    picnic: "park",

    // --- Arts / Culture ---
    art: "museum",
    history: "museum",
    culture: "museum",
    books: "bookstore_cafe",
    reading: "bookstore_cafe",
    photography: "museum",

    // --- Entertainment ---
    music: "live_music",
    concerts: "live_music",
    movies: "cinema",
    gaming: "arcade",
    bowling: "arcade",

    // --- Lifestyle ---
    shopping: "mall",
    cooking: "cooking_class",
    fitness: "adventure",
    yoga: "wellness",
    spa: "wellness",
    dancing: "dance_venue",
};

// ============================================================
// Curated Venues by Category & City
// ============================================================

const venuesByCategory = {
    // --- CAFÉS ---
    cafe: {
        mumbai: [
            { place_name: "Birdsong Café", rating: 4.7, address: "Hill Road, Bandra, Mumbai", image_url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80", description: "Organic café with garden seating, specialty coffee & all-day brunch." },
            { place_name: "Subko Coffee Roasters", rating: 4.8, address: "Bandra West, Mumbai", image_url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80", description: "Third-wave coffee roastery with single-origin brews & minimalist design." },
            { place_name: "Kala Ghoda Café", rating: 4.6, address: "Kala Ghoda, Fort, Mumbai", image_url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80", description: "Art-district café perfect for deep conversations over cappuccinos." },
        ],
        delhi: [
            { place_name: "Blue Tokai Coffee", rating: 4.7, address: "Champa Gali, Saket, Delhi", image_url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80", description: "Specialty coffee in Delhi's hidden artisan alley." },
            { place_name: "Ama Café", rating: 4.6, address: "Majnu Ka Tilla, Delhi", image_url: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=800&q=80", description: "Tibetan-inspired café with momos, coffee & fairy-lit rooftop." },
            { place_name: "Perch Wine & Coffee Bar", rating: 4.7, address: "Khan Market, Delhi", image_url: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=800&q=80", description: "European bistro vibes with curated wines and third-wave coffee." },
        ],
        bangalore: [
            { place_name: "Third Wave Coffee", rating: 4.7, address: "Indiranagar, Bangalore", image_url: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=800&q=80", description: "India's favorite specialty coffee chain — cozy and modern." },
            { place_name: "Dialogues Café", rating: 4.6, address: "Koramangala, Bangalore", image_url: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800&q=80", description: "Co-working café with artisan coffee and creative community." },
            { place_name: "Hatti Kaapi", rating: 4.5, address: "Church Street, Bangalore", image_url: "https://images.unsplash.com/photo-1507133750040-4a8f57021571?w=800&q=80", description: "Traditional South Indian filter coffee in a heritage setting." },
        ],
    },

    // --- RESTAURANTS ---
    restaurant: {
        mumbai: [
            { place_name: "Bastian", rating: 4.8, address: "B/1 New Kamal Building, Bandra, Mumbai", image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80", description: "Celebrity-favorite seafood restaurant with modern coastal cuisine." },
            { place_name: "Pali Village Café", rating: 4.6, address: "Pali Naka, Bandra, Mumbai", image_url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80", description: "Charming European-style café with pasta, risotto & cocktails." },
            { place_name: "Yauatcha", rating: 4.7, address: "BKC, Mumbai", image_url: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=80", description: "Modern Chinese teahouse — dim sum, desserts & ambiance." },
        ],
        delhi: [
            { place_name: "Olive Bar & Kitchen", rating: 4.7, address: "Mehrauli, Delhi", image_url: "https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=800&q=80", description: "Fairy-lit courtyard dining with Mediterranean-Italian cuisine." },
            { place_name: "Indian Accent", rating: 4.9, address: "The Lodhi, Delhi", image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80", description: "India's #1 restaurant — inventive Indian fine dining." },
            { place_name: "Dum Pukht", rating: 4.8, address: "ITC Maurya, Delhi", image_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80", description: "Legendary Awadhi cuisine — slow-cooked royal dishes." },
        ],
        bangalore: [
            { place_name: "Karavalli", rating: 4.8, address: "The Gateway Hotel, Bangalore", image_url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80", description: "Iconic coastal Karnataka cuisine in an open-air pavilion." },
            { place_name: "Olive Beach", rating: 4.7, address: "Ashok Nagar, Bangalore", image_url: "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=800&q=80", description: "Mediterranean fine dining in a stunning heritage villa." },
            { place_name: "Toit Brewpub", rating: 4.7, address: "Indiranagar, Bangalore", image_url: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80", description: "Legendary brewpub with craft beers & wood-fired food." },
        ],
    },

    // --- PARKS ---
    park: {
        mumbai: [
            { place_name: "Sanjay Gandhi National Park", rating: 4.7, address: "Borivali East, Mumbai", image_url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80", description: "Urban jungle with Kanheri Caves trail and nature walks." },
            { place_name: "Marine Drive Promenade", rating: 4.8, address: "Marine Drive, Mumbai", image_url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80", description: "The Queen's Necklace — perfect sunset walks by the sea." },
            { place_name: "Bandra-Worli Sea Link Walk", rating: 4.6, address: "Bandra, Mumbai", image_url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80", description: "Seaside promenade with stunning bridge views." },
        ],
        delhi: [
            { place_name: "Lodhi Garden", rating: 4.8, address: "Lodhi Road, Delhi", image_url: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80", description: "Romantic walks around 15th-century tombs & lush gardens." },
            { place_name: "Garden of Five Senses", rating: 4.6, address: "Saket, Delhi", image_url: "https://images.unsplash.com/photo-1416169607655-0c2b3ce2e1cc?w=800&q=80", description: "Sensory-rich park with sculptures, bamboo courts & amphitheatre." },
            { place_name: "Hauz Khas Deer Park", rating: 4.5, address: "Hauz Khas, Delhi", image_url: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80", description: "Lake, deer, and medieval ruins — a nature oasis in South Delhi." },
        ],
        bangalore: [
            { place_name: "Cubbon Park", rating: 4.8, address: "Kasturba Road, Bangalore", image_url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80", description: "300-acre heritage park — Bangalore's green heart." },
            { place_name: "Lalbagh Botanical Garden", rating: 4.7, address: "Lalbagh, Bangalore", image_url: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&q=80", description: "240-year-old garden with a glass house and rare plants." },
            { place_name: "Nandi Hills", rating: 4.7, address: "Chikkaballapur, near Bangalore", image_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80", description: "Iconic sunrise point with panoramic views." },
        ],
    },

    // --- MUSEUMS ---
    museum: {
        mumbai: [
            { place_name: "CSMVS Museum", rating: 4.7, address: "Fort, Mumbai", image_url: "https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=800&q=80", description: "Mumbai's grand museum with art, archaeology, and natural history." },
            { place_name: "Dr. Bhau Daji Lad Museum", rating: 4.6, address: "Byculla, Mumbai", image_url: "https://images.unsplash.com/photo-1566127444979-b3d2b654e3d7?w=800&q=80", description: "Beautifully restored Victoria-era museum with decorative arts." },
            { place_name: "NGMA Mumbai", rating: 4.5, address: "Fort, Mumbai", image_url: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80", description: "National Gallery of Modern Art — contemporary Indian masterworks." },
        ],
        delhi: [
            { place_name: "National Museum", rating: 4.6, address: "Janpath, Delhi", image_url: "https://images.unsplash.com/photo-1565060169194-19fabf6cdc04?w=800&q=80", description: "India's largest museum with 200,000+ artifacts." },
            { place_name: "Kiran Nadar Museum of Art", rating: 4.7, address: "Saket, Delhi", image_url: "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&q=80", description: "Contemporary art museum with bold Indian installations." },
            { place_name: "National Crafts Museum", rating: 4.5, address: "Pragati Maidan, Delhi", image_url: "https://images.unsplash.com/photo-1594839696666-c2fe0bfaa89e?w=800&q=80", description: "Living museum of Indian folk and tribal art." },
        ],
        bangalore: [
            { place_name: "HAL Aerospace Museum", rating: 4.6, address: "Old Airport Road, Bangalore", image_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80", description: "Aviation history with real aircraft displays." },
            { place_name: "National Gallery of Modern Art", rating: 4.5, address: "Palace Road, Bangalore", image_url: "https://images.unsplash.com/photo-1574265365427-9edca5575f43?w=800&q=80", description: "Contemporary Indian art in a heritage mansion." },
            { place_name: "Visvesvaraya Museum", rating: 4.7, address: "Kasturba Road, Bangalore", image_url: "https://images.unsplash.com/photo-1495005367111-89d3e7f10ae4?w=800&q=80", description: "Interactive science museum — fun and educational." },
        ],
    },

    // --- LIVE MUSIC ---
    live_music: {
        mumbai: [
            { place_name: "The Quarter", rating: 4.7, address: "Girgaon, Mumbai", image_url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80", description: "Intimate live music venue with jazz, blues & world music." },
            { place_name: "antiSOCIAL", rating: 4.6, address: "Lower Parel, Mumbai", image_url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=80", description: "Underground music venue with indie bands & electronic acts." },
            { place_name: "Hard Rock Café", rating: 4.5, address: "Worli, Mumbai", image_url: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=800&q=80", description: "Iconic rock-themed bar with live bands every weekend." },
        ],
        delhi: [
            { place_name: "The Piano Man Jazz Club", rating: 4.8, address: "Safdarjung Enclave, Delhi", image_url: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800&q=80", description: "Delhi's finest jazz club with world-class live performances." },
            { place_name: "Hard Rock Café", rating: 4.5, address: "DLF Place, Saket, Delhi", image_url: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80", description: "Global rock franchise with live music & legendary burgers." },
            { place_name: "Summer House Café", rating: 4.6, address: "Aurobindo Marg, Delhi", image_url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80", description: "Indie music hub with rooftop gigs and craft cocktails." },
        ],
        bangalore: [
            { place_name: "The Humming Tree", rating: 4.7, address: "Indiranagar, Bangalore", image_url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&q=80", description: "Bangalore's best live music venue — indie, jazz, electronic." },
            { place_name: "BFlat Bar", rating: 4.6, address: "100 Feet Road, Indiranagar, Bangalore", image_url: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=800&q=80", description: "Cozy jazz bar with nightly live performances." },
            { place_name: "Hard Rock Café", rating: 4.5, address: "St. Mark's Road, Bangalore", image_url: "https://images.unsplash.com/photo-1526328003168-2b5b3c4c3e05?w=800&q=80", description: "Rock-themed nights with live bands & classic cocktails." },
        ],
    },

    // --- BOOKSTORE CAFÉS ---
    bookstore_cafe: {
        mumbai: [
            { place_name: "Kitab Khana", rating: 4.7, address: "Flora Fountain, Fort, Mumbai", image_url: "https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=800&q=80", description: "Heritage bookstore with café — perfect for literary dates." },
            { place_name: "Title Waves", rating: 4.6, address: "Bandra West, Mumbai", image_url: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80", description: "Massive bookstore with a reading lounge and coffee counter." },
            { place_name: "Leaping Windows", rating: 4.5, address: "Versova, Mumbai", image_url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80", description: "Comic book café with board games and specialty coffee." },
        ],
        delhi: [
            { place_name: "Bahrisons", rating: 4.7, address: "Khan Market, Delhi", image_url: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&q=80", description: "Delhi's iconic independent bookstore since 1953." },
            { place_name: "Full Circle Bookstore", rating: 4.6, address: "Khan Market, Delhi", image_url: "https://images.unsplash.com/photo-1526243741027-444d633d7365?w=800&q=80", description: "Curated bookstore with literary events and café." },
            { place_name: "Kunzum Travel Café", rating: 4.5, address: "Hauz Khas, Delhi", image_url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80", description: "Pay-what-you-like travel café with books and stories." },
        ],
        bangalore: [
            { place_name: "Blossom Book House", rating: 4.8, address: "Church Street, Bangalore", image_url: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&q=80", description: "Legendary used bookstore — treasure hunting for bibliophiles." },
            { place_name: "Atta Galatta", rating: 4.7, address: "Koramangala, Bangalore", image_url: "https://images.unsplash.com/photo-1600189261867-30e5ffe7b8da?w=800&q=80", description: "Independent bookstore with events, coffee & community." },
            { place_name: "Champaca Bookstore", rating: 4.6, address: "Vasanth Nagar, Bangalore", image_url: "https://images.unsplash.com/photo-1550399105-c4db5fb85c18?w=800&q=80", description: "Curated multilingual bookstore with a literary café." },
        ],
    },

    // --- CINEMA ---
    cinema: {
        mumbai: [
            { place_name: "PVR IMAX Palladium", rating: 4.7, address: "Lower Parel, Mumbai", image_url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80", description: "Massive IMAX with Dolby Atmos — the ultimate movie date." },
            { place_name: "Regal Cinema", rating: 4.6, address: "Colaba, Mumbai", image_url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&q=80", description: "Art-deco heritage cinema — a timeless Mumbai classic." },
        ],
        delhi: [
            { place_name: "PVR Director's Cut", rating: 4.8, address: "Ambience Mall, Delhi", image_url: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&q=80", description: "Luxury cinema with à la carte dining at your recliner." },
            { place_name: "INOX Insignia", rating: 4.6, address: "Nehru Place, Delhi", image_url: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800&q=80", description: "Premium screens with blankets, pillows & gourmet bites." },
        ],
        bangalore: [
            { place_name: "PVR Luxe", rating: 4.7, address: "Phoenix Marketcity, Bangalore", image_url: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800&q=80", description: "Ultra-premium screens with leather recliners & butler service." },
            { place_name: "INOX Lido", rating: 4.6, address: "Ulsoor, Bangalore", image_url: "https://images.unsplash.com/photo-1460881680858-30d872d5b530?w=800&q=80", description: "Heritage cinema renovated with state-of-the-art sound." },
        ],
    },

    // --- ARCADE / GAMING ---
    arcade: {
        mumbai: [
            { place_name: "Smaaash", rating: 4.5, address: "Lower Parel, Mumbai", image_url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80", description: "VR gaming, go-karting & cricket simulators — all in one!" },
            { place_name: "Hakone Entertainment", rating: 4.5, address: "BKC, Mumbai", image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80", description: "Japanese-themed arcade with bowling, gaming & karaoke." },
        ],
        delhi: [
            { place_name: "Zero Latency VR", rating: 4.7, address: "Noida, near Delhi", image_url: "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=800&q=80", description: "Free-roam VR gaming — fight zombies together!" },
            { place_name: "Playbox Café", rating: 4.6, address: "Hauz Khas, Delhi", image_url: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=800&q=80", description: "Board game café with 200+ games, PS5 & quirky cocktails." },
        ],
        bangalore: [
            { place_name: "BONKERS", rating: 4.6, address: "Koramangala, Bangalore", image_url: "https://images.unsplash.com/photo-1545327722-034b308e4936?w=800&q=80", description: "Bowling, arcade games, laser tag & VR — all in one!" },
            { place_name: "Xtreme Sports Bar", rating: 4.5, address: "Indiranagar, Bangalore", image_url: "https://images.unsplash.com/photo-1552820728-8b83bb6b2b28?w=800&q=80", description: "Gaming bar with pool, foosball & console gaming." },
        ],
    },
};

// ============================================================
// INSTANT SUGGESTION ENGINE
// ============================================================

/**
 * Returns top 3 date suggestions instantly based on shared interests.
 * Zero API calls — pure in-memory filtering.
 * Execution time: < 5ms.
 */
function getInstantSuggestions(city, interests = [], food = null, activity = null) {
    const cityKey = (city || "mumbai").toLowerCase().trim()
        .replace(/\s+/g, '')
        .replace('newdelhi', 'delhi')
        .replace('bengaluru', 'bangalore');

    const results = [];
    const seenNames = new Set();

    // 1. Map interests to venue categories and collect matches
    const allInterests = [...interests];
    if (food) allInterests.push(food.toLowerCase());
    if (activity) allInterests.push(activity.toLowerCase());

    for (const interest of allInterests) {
        const category = interestMap[interest.toLowerCase().trim()];
        if (!category) continue;

        const cityVenues = venuesByCategory[category]?.[cityKey];
        if (!cityVenues) continue;

        for (const venue of cityVenues) {
            if (!seenNames.has(venue.place_name)) {
                seenNames.add(venue.place_name);
                results.push({
                    ...venue,
                    place_type: category,
                    reason: generateReason(interest, category, venue.place_name),
                    maps_url: `https://www.google.com/maps/search/${encodeURIComponent(venue.place_name + " " + city)}`,
                    suggested_time: getSuggestedTime(category),
                });
            }
        }
        if (results.length >= 3) break;
    }

    // 2. Fallback: if not enough results, pull top-rated from any category in the city
    if (results.length < 3) {
        for (const [cat, cities] of Object.entries(venuesByCategory)) {
            if (results.length >= 3) break;
            const cityVenues = cities[cityKey];
            if (!cityVenues) continue;

            for (const venue of cityVenues) {
                if (!seenNames.has(venue.place_name)) {
                    seenNames.add(venue.place_name);
                    results.push({
                        ...venue,
                        place_type: cat,
                        reason: `A top-rated ${cat.replace('_', ' ')} in ${city} — perfect for a memorable first date!`,
                        maps_url: `https://www.google.com/maps/search/${encodeURIComponent(venue.place_name + " " + city)}`,
                        suggested_time: getSuggestedTime(cat),
                    });
                }
                if (results.length >= 3) break;
            }
        }
    }

    // 3. Global fallback: use Mumbai venues if city is unknown
    if (results.length < 3) {
        for (const [cat, cities] of Object.entries(venuesByCategory)) {
            if (results.length >= 3) break;
            const fallback = cities['mumbai'] || cities['delhi'] || [];
            for (const venue of fallback) {
                if (!seenNames.has(venue.place_name)) {
                    seenNames.add(venue.place_name);
                    results.push({
                        ...venue,
                        place_type: cat,
                        reason: `A highly-recommended spot for a wonderful first date experience!`,
                        maps_url: `https://www.google.com/maps/search/${encodeURIComponent(venue.place_name)}`,
                        suggested_time: getSuggestedTime(cat),
                    });
                }
                if (results.length >= 3) break;
            }
        }
    }

    // Sort by rating, return top 3
    return results.sort((a, b) => b.rating - a.rating).slice(0, 3);
}

/**
 * Generates a human-friendly reason for why a venue is perfect.
 */
function generateReason(interest, category, placeName) {
    const reasons = {
        cafe: `Since you both love ${interest}, ${placeName} is the perfect cozy spot for deep conversations over specialty coffee.`,
        restaurant: `Your shared love for ${interest} makes ${placeName} an ideal choice — great food, great vibes, great company.`,
        park: `Both of you enjoy ${interest}, and ${placeName} offers the perfect natural setting for a relaxed first date.`,
        museum: `Your mutual interest in ${interest} means ${placeName} will give you plenty to explore and talk about together.`,
        live_music: `Since you both love ${interest}, ${placeName} will set the perfect mood with incredible live performances.`,
        bookstore_cafe: `Your shared passion for ${interest} makes ${placeName} a dream date spot — browse shelves, sip coffee, connect.`,
        cinema: `Both of you enjoy ${interest}, and ${placeName} offers a premium experience for a classic movie date.`,
        arcade: `Your mutual love for ${interest} means ${placeName} will be an exciting, fun-filled first date!`,
        bar: `Since you both appreciate ${interest}, ${placeName} offers the perfect ambiance to unwind together.`,
    };
    return reasons[category] || `A perfect match for your shared love of ${interest}!`;
}

function getSuggestedTime(category) {
    const times = {
        cafe: "Afternoon",
        park: "Afternoon",
        museum: "Afternoon",
        bookstore_cafe: "Afternoon",
        restaurant: "Evening",
        bar: "Evening",
        live_music: "Evening",
        cinema: "Evening",
        arcade: "Evening",
    };
    return times[category] || "Evening";
}

module.exports = { getInstantSuggestions, interestMap, venuesByCategory };
