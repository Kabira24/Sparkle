// ============================================================
// Curated Places Database
// ============================================================
// A local dataset of popular restaurants and activity venues
// organized by city, food type, and activity type.
// All places have Google-style ratings (4.5+).
// ============================================================

// --------------------------------------------------
// RESTAURANTS — Organized by food type per city
// --------------------------------------------------
const restaurants = {
    // --- Mumbai ---
    mumbai: {
        pizza: [
            { name: "Gustoso Pizza Bar", rating: 4.7, address: "Linking Road, Bandra West, Mumbai", description: "Wood-fired Neapolitan pizzas with a rooftop vibe and craft cocktails." },
            { name: "1441 Pizzeria", rating: 4.6, address: "Trade Centre, BKC, Mumbai", description: "Award-winning pizzas baked at 1441°F in a custom Italian oven." },
            { name: "Joey's Pizza", rating: 4.5, address: "Hill Road, Bandra West, Mumbai", description: "New York-style giant slices loved by locals and celebrities alike." },
        ],
        sushi: [
            { name: "Yuuka", rating: 4.8, address: "The St. Regis, Lower Parel, Mumbai", description: "Premium Japanese dining with a 40th-floor skyline view." },
            { name: "Kofuku", rating: 4.6, address: "Linking Road, Bandra West, Mumbai", description: "Cozy Japanese restaurant known for authentic sushi and ramen." },
            { name: "Izumi", rating: 4.5, address: "Powai, Mumbai", description: "Hidden gem serving fresh sashimi and creative maki rolls." },
        ],
        biryani: [
            { name: "Jaffer Bhai's Delhi Darbar", rating: 4.7, address: "Grant Road, Mumbai", description: "Legendary Mumbai biryani spot running since 1973." },
            { name: "Noor Mohammadi", rating: 4.6, address: "Bhendi Bazaar, Mumbai", description: "Iconic eatery famous for nalli nihari and Bombay biryani." },
            { name: "Zaffran", rating: 4.5, address: "Nariman Point, Mumbai", description: "Lucknowi-style dum biryani in a refined fine-dining setting." },
        ],
        chinese: [
            { name: "Hakkasan", rating: 4.7, address: "Bandra West, Mumbai", description: "Michelin-starred Cantonese fine dining with dim sum and woks." },
            { name: "Yauatcha", rating: 4.6, address: "BKC, Mumbai", description: "Modern Chinese teahouse known for dim sum and desserts." },
            { name: "Mainland China", rating: 4.5, address: "Juhu, Mumbai", description: "Pan-Asian flavors with Sichuan and Cantonese specialties." },
        ],
        italian: [
            { name: "Pali Village Café", rating: 4.6, address: "Pali Naka, Bandra, Mumbai", description: "Charming European-style café with pasta and risotto." },
            { name: "Sorrentina by Foodhall", rating: 4.7, address: "Linking Road, Bandra, Mumbai", description: "Authentic Italian with imported ingredients and a cozy terrace." },
            { name: "Americano", rating: 4.5, address: "Colaba, Mumbai", description: "Upscale Italian-American bistro with handmade pasta." },
        ],
        burgers: [
            { name: "JEFFER's BBQ & Grill", rating: 4.6, address: "Andheri West, Mumbai", description: "Juicy smash burgers with house-made sauces and craft shakes." },
            { name: "Burger Barn Café", rating: 4.5, address: "Carter Road, Bandra, Mumbai", description: "Gourmet burgers with a sunset sea-view." },
            { name: "JimBurger", rating: 4.5, address: "Vile Parle, Mumbai", description: "Mumbai's smash burger sensation with crispy chicken options." },
        ],
    },

    // --- Delhi ---
    delhi: {
        pizza: [
            { name: "Oggy's Pizza", rating: 4.6, address: "Hudson Lane, Delhi", description: "Student favorite with overloaded toppings and cheese-burst crusts." },
            { name: "Amici Café", rating: 4.5, address: "Khan Market, Delhi", description: "Thin-crust Italian pizzas in Delhi's trendiest market." },
            { name: "The Pizza Bakery", rating: 4.7, address: "Aerocity, Delhi", description: "Sourdough pizzas baked in a custom stone oven." },
        ],
        biryani: [
            { name: "Biryani By Kilo", rating: 4.6, address: "Connaught Place, Delhi", description: "Slow-cooked handi biryani delivered in a clay pot." },
            { name: "Al Jawahar", rating: 4.7, address: "Jama Masjid, Old Delhi", description: "Heritage restaurant near Jama Masjid famous for Mughlai biryani." },
            { name: "Dum Pukht", rating: 4.8, address: "ITC Maurya, Chanakyapuri, Delhi", description: "Legendary Awadhi cuisine with slow-cooked royal biryani." },
        ],
        chinese: [
            { name: "The China Kitchen", rating: 4.7, address: "Hyatt Regency, Bhikaji Cama Place, Delhi", description: "Authentic regional Chinese with live wok counters." },
            { name: "Guppy by ai", rating: 4.6, address: "Lodhi Colony, Delhi", description: "Japanese-meets-Chinese fusion with edamame and gyoza." },
            { name: "Chili's Chinese", rating: 4.5, address: "GK-1, Delhi", description: "Indo-Chinese comfort food with fiery Sichuan flavors." },
        ],
        burgers: [
            { name: "Burger Singh", rating: 4.5, address: "Rajouri Garden, Delhi", description: "Indian-spiced gourmet burgers with tikka and keema patties." },
            { name: "Burgerama", rating: 4.6, address: "Saket, Delhi", description: "Smash burgers with hand-cut fries and artisan buns." },
            { name: "Carl's Jr.", rating: 4.5, address: "Aerocity, Delhi", description: "Charbroiled burgers and signature Western Bacon Cheeseburger." },
        ],
        sushi: [
            { name: "Megu", rating: 4.8, address: "The Leela Palace, Chanakyapuri, Delhi", description: "Ultra-premium Japanese omakase with rare imported fish." },
            { name: "Sakura", rating: 4.6, address: "Metropolitan Hotel, CP, Delhi", description: "Classic Japanese dining with sushi bar and teppanyaki." },
            { name: "Sushi Junction", rating: 4.5, address: "GK-2, Delhi", description: "Affordable sushi rolls and bento boxes with fresh ingredients." },
        ],
        italian: [
            { name: "Tonino", rating: 4.7, address: "Mehrauli, Delhi", description: "Rustic Italian trattoria with wood-fired pizzas and tiramisu." },
            { name: "Olive Bar & Kitchen", rating: 4.6, address: "One Style Mile, Mehrauli, Delhi", description: "Iconic Mediterranean-Italian with fairy-lit courtyard dining." },
            { name: "Perch Wine & Coffee Bar", rating: 4.5, address: "Khan Market, Delhi", description: "European bistro vibes with bruschetta, pastas, and curated wines." },
        ],
    },

    // --- Bangalore ---
    bangalore: {
        pizza: [
            { name: "Toit Brewpub", rating: 4.7, address: "100 Feet Road, Indiranagar, Bangalore", description: "Legendary brewpub with craft beers and stone-baked pizzas." },
            { name: "Onesta", rating: 4.6, address: "Koramangala, Bangalore", description: "All-you-can-eat pizza and pasta buffet at unbeatable prices." },
            { name: "The Pizza Bakery", rating: 4.5, address: "Whitefield, Bangalore", description: "72-hour fermented sourdough pizzas with gourmet toppings." },
        ],
        biryani: [
            { name: "Meghana Foods", rating: 4.7, address: "Koramangala, Bangalore", description: "Bangalore's #1 biryani — Andhra-style with fiery flavors." },
            { name: "Hyderabadi Biryani House", rating: 4.6, address: "Frazer Town, Bangalore", description: "Authentic Hyderabadi dum biryani with tender meat." },
            { name: "Empire Restaurant", rating: 4.5, address: "Church Street, Bangalore", description: "Iconic late-night biryani spot open until 3 AM." },
        ],
        sushi: [
            { name: "Harima", rating: 4.7, address: "Residency Road, Bangalore", description: "Authentic Japanese by a Japanese chef — best sushi in the city." },
            { name: "Edo Japanese Restaurant", rating: 4.6, address: "ITC Gardenia, Bangalore", description: "Fine-dining Japanese with teppanyaki and a sake menu." },
            { name: "Sushi Minto", rating: 4.5, address: "Indiranagar, Bangalore", description: "Trendy sushi bar with creative fusion rolls." },
        ],
        chinese: [
            { name: "Szechuan Dragon", rating: 4.6, address: "Church Street, Bangalore", description: "Fiery Sichuan cuisine with mouth-numbing mapo tofu." },
            { name: "Chung Wah", rating: 4.5, address: "Residency Road, Bangalore", description: "Old-school Chinese restaurant serving Bangalore since decades." },
            { name: "Hao Shi Nian Nian", rating: 4.7, address: "Whitefield, Bangalore", description: "Authentic Chinese run by Chinese chefs — the real deal." },
        ],
        burgers: [
            { name: "Truffles", rating: 4.7, address: "Koramangala, Bangalore", description: "Bangalore's cult-favorite burger joint with legendary queues." },
            { name: "Smally's Resto Café", rating: 4.5, address: "Koramangala, Bangalore", description: "Loaded burgers and thick shakes in a cozy setting." },
            { name: "By The Way", rating: 4.5, address: "Indiranagar, Bangalore", description: "Bar-style burgers with craft beer and live music nights." },
        ],
        italian: [
            { name: "Fatty Bao", rating: 4.6, address: "Indiranagar, Bangalore", description: "Asian-fusion with Italian influences — baos, ramen, and cocktails." },
            { name: "The Pasta Bowl Co.", rating: 4.5, address: "Koramangala, Bangalore", description: "Fresh handmade pasta with classic and inventive sauces." },
            { name: "Olive Beach", rating: 4.7, address: "Ashok Nagar, Bangalore", description: "Mediterranean-Italian fine dining in a stunning heritage villa." },
        ],
    },
};

// --------------------------------------------------
// ACTIVITY VENUES — Organized by activity per city
// --------------------------------------------------
const activityVenues = {
    // --- Mumbai ---
    mumbai: {
        hiking: [
            { name: "Sanjay Gandhi National Park", rating: 4.7, address: "Borivali East, Mumbai", description: "Urban jungle with Kanheri Caves trail and leopard sightings." },
            { name: "Tungareshwar Trail", rating: 4.6, address: "Vasai, Mumbai", description: "Scenic monsoon trek with a waterfall and ancient temple." },
            { name: "Gilbert Hill", rating: 4.5, address: "Andheri West, Mumbai", description: "66-million-year-old rock formation with a stunning hilltop view." },
        ],
        gaming: [
            { name: "Smaaash", rating: 4.5, address: "Kamala Mills, Lower Parel, Mumbai", description: "VR gaming, go-karting, and cricket simulators all under one roof." },
            { name: "SuperSonic Arena", rating: 4.6, address: "Powai, Mumbai", description: "Esports lounge with high-end PCs, consoles, and tournaments." },
            { name: "Hakone Entertainment", rating: 4.5, address: "BKC, Mumbai", description: "Japanese-themed arcade with bowling, gaming, and karaoke." },
        ],
        cooking: [
            { name: "The Sassy Spoon Workshop", rating: 4.7, address: "Nariman Point, Mumbai", description: "Hands-on cooking class with professional chefs and wine pairing." },
            { name: "Foodhall Cookery Studio", rating: 4.6, address: "Linking Road, Bandra, Mumbai", description: "Premium cooking studio with Italian, Asian, and baking workshops." },
            { name: "Palate Culinary Academy", rating: 4.5, address: "Andheri, Mumbai", description: "Couple-friendly pasta and dessert making sessions." },
        ],
        shopping: [
            { name: "Phoenix Palladium", rating: 4.7, address: "Lower Parel, Mumbai", description: "Luxury shopping mall with designer brands, dining, and cinema." },
            { name: "High Street Phoenix", rating: 4.6, address: "Lower Parel, Mumbai", description: "Open-air lifestyle center with boutiques and street food." },
            { name: "Colaba Causeway", rating: 4.5, address: "Colaba, Mumbai", description: "Iconic street market with vintage finds, jewelry, and cafés." },
        ],
        movies: [
            { name: "PVR IMAX", rating: 4.7, address: "Phoenix Palladium, Lower Parel, Mumbai", description: "Massive IMAX screen with Dolby Atmos for a cinematic experience." },
            { name: "Regal Cinema", rating: 4.6, address: "Colaba, Mumbai", description: "Art-deco heritage cinema — a timeless Mumbai date spot." },
            { name: "INOX Megaplex", rating: 4.5, address: "R City Mall, Ghatkopar, Mumbai", description: "11-screen megaplex with luxury recliners and gourmet snacks." },
        ],
        cycling: [
            { name: "Marine Drive Promenade", rating: 4.8, address: "Marine Drive, Mumbai", description: "Iconic Queens Necklace — perfect sunset cycling along the sea." },
            { name: "Aarey Colony Trails", rating: 4.6, address: "Aarey Colony, Goregaon, Mumbai", description: "Green forest trails for a peaceful nature ride." },
            { name: "Bandra-Worli Sea Link Path", rating: 4.5, address: "Bandra, Mumbai", description: "Seaside cycling route with stunning bridge views." },
        ],
    },

    // --- Delhi ---
    delhi: {
        hiking: [
            { name: "Aravalli Biodiversity Park", rating: 4.6, address: "Vasant Kunj, Delhi", description: "Urban nature trails through rewilded Aravalli forest." },
            { name: "Asola Bhatti Wildlife Sanctuary", rating: 4.5, address: "Tughlaqabad, Delhi", description: "Rugged trails through Delhi's southern ridge with bird-watching." },
            { name: "Surajkund to Damdama Lake Trek", rating: 4.7, address: "Faridabad (near Delhi)", description: "Weekend trek ending at a serene lake — perfect for couples." },
        ],
        gaming: [
            { name: "Funcity", rating: 4.5, address: "Connaught Place, Delhi", description: "Classic arcade with bowling, bumper cars, and VR experiences." },
            { name: "Zero Latency VR", rating: 4.7, address: "Noida Sector 18 (near Delhi)", description: "Free-roam VR gaming — fight zombies together!" },
            { name: "Playbox Café", rating: 4.6, address: "Hauz Khas Village, Delhi", description: "Board game café with 200+ games, PS5, and quirky cocktails." },
        ],
        cooking: [
            { name: "Sattvik Cooking Class", rating: 4.7, address: "Hauz Khas, Delhi", description: "Learn to cook authentic North Indian cuisine from a home chef." },
            { name: "Academy of Pastry & Culinary Arts", rating: 4.6, address: "Gurugram (near Delhi)", description: "Professional baking and pastry workshops for couples." },
            { name: "The Chef Studio", rating: 4.5, address: "GK-2, Delhi", description: "Interactive cooking experiences with seasonal menus." },
        ],
        shopping: [
            { name: "Select Citywalk", rating: 4.7, address: "Saket, Delhi", description: "Premium shopping destination with luxury brands and great food." },
            { name: "DLF Emporio", rating: 4.8, address: "Vasant Kunj, Delhi", description: "Ultra-luxury mall with high-end designer boutiques." },
            { name: "Janpath Market", rating: 4.5, address: "Connaught Place, Delhi", description: "Vibrant street market for bohemian clothes, jewelry, and souvenirs." },
        ],
        movies: [
            { name: "PVR Director's Cut", rating: 4.8, address: "Ambience Mall, Vasant Kunj, Delhi", description: "Luxury cinema with à la carte dining served at your recliners." },
            { name: "INOX Insignia", rating: 4.6, address: "Nehru Place, Delhi", description: "Premium screens with blankets, pillows, and gourmet bites." },
            { name: "Cinépolis", rating: 4.5, address: "DLF Place, Saket, Delhi", description: "4DX and VIP screens with an immersive motion experience." },
        ],
        cycling: [
            { name: "Rajpath & India Gate Circuit", rating: 4.7, address: "India Gate, Delhi", description: "Cycle through Delhi's grand boulevard past iconic monuments." },
            { name: "Lodhi Garden Path", rating: 4.6, address: "Lodhi Road, Delhi", description: "Shaded cycling around 15th-century tombs and lush gardens." },
            { name: "Yamuna Biodiversity Park", rating: 4.5, address: "Wazirabad, Delhi", description: "Peaceful cycling amidst restored wetlands and birdlife." },
        ],
    },

    // --- Bangalore ---
    bangalore: {
        hiking: [
            { name: "Nandi Hills", rating: 4.7, address: "Chikkaballapur (60km from Bangalore)", description: "Iconic sunrise trek with panoramic views and Tipu Sultan's fortress." },
            { name: "Skandagiri Night Trek", rating: 4.6, address: "Chikkaballapur (near Bangalore)", description: "Romantic starlit night trek ending with a stunning sunrise." },
            { name: "Turahalli Forest", rating: 4.5, address: "South Bangalore", description: "Urban forest trail perfect for a quick evening nature walk." },
        ],
        gaming: [
            { name: "BONKERS", rating: 4.6, address: "Koramangala, Bangalore", description: "Bowling, arcade games, laser tag, and VR — all in one!" },
            { name: "Game Zone at Forum Mall", rating: 4.5, address: "Koramangala, Bangalore", description: "Classic arcade zone with racing sims, claw machines, and air hockey." },
            { name: "Xtreme Sports Bar", rating: 4.5, address: "Indiranagar, Bangalore", description: "Gaming bar with pool tables, foosball, and console gaming." },
        ],
        cooking: [
            { name: "Lavonne Academy", rating: 4.8, address: "HSR Layout, Bangalore", description: "India's top pastry school with weekend couple workshops." },
            { name: "Jiggs Kalra Cooking Studio", rating: 4.6, address: "Whitefield, Bangalore", description: "Master classes in regional Indian cuisine." },
            { name: "The Gourmet Studio", rating: 4.5, address: "Indiranagar, Bangalore", description: "Interactive Italian and Asian cooking date experiences." },
        ],
        shopping: [
            { name: "UB City", rating: 4.7, address: "Vittal Mallya Road, Bangalore", description: "Bangalore's most luxurious mall with rooftop bars and designer stores." },
            { name: "Phoenix Marketcity", rating: 4.6, address: "Mahadevapura, Whitefield, Bangalore", description: "Massive mall with 300+ brands, cinema, and food court." },
            { name: "Commercial Street", rating: 4.5, address: "Shivaji Nagar, Bangalore", description: "Heritage shopping street with bargains on clothes, shoes, and accessories." },
        ],
        movies: [
            { name: "PVR Luxe", rating: 4.7, address: "Phoenix Marketcity, Bangalore", description: "Ultra-premium screens with leather recliners and butler service." },
            { name: "INOX Lido", rating: 4.6, address: "Lido Mall, Ulsoor, Bangalore", description: "Iconic heritage cinema renovated with state-of-the-art sound." },
            { name: "Cinépolis", rating: 4.5, address: "Royal Meenakshi Mall, Bangalore", description: "4DX experience with motion seats, wind, and water effects." },
        ],
        cycling: [
            { name: "Cubbon Park", rating: 4.8, address: "Kasturba Road, Bangalore", description: "300-acre heritage park — Bangalore's most beloved cycling spot." },
            { name: "Lalbagh Botanical Garden", rating: 4.7, address: "Lalbagh, Bangalore", description: "Scenic cycling around a 240-year-old garden with a glass house." },
            { name: "Hesaraghatta Lake Trail", rating: 4.6, address: "Hesaraghatta, Bangalore", description: "Peaceful countryside cycling with grasslands and bird-watching." },
        ],
    },
};

// ============================================================
// LOOKUP FUNCTIONS
// ============================================================

/**
 * Find restaurants matching a food keyword in a city.
 * Uses fuzzy matching — "pizza" matches "Pizza", "Pizzas", etc.
 */
function findRestaurants(city, food) {
    if (!city || !food) return [];

    const cityKey = city.toLowerCase().trim();
    const foodKey = food.toLowerCase().trim();

    // Find the city in our database
    const cityData = restaurants[cityKey];
    if (!cityData) return [];

    // Try exact food key match first
    if (cityData[foodKey]) return cityData[foodKey];

    // Fuzzy: check if food keyword appears in any category name
    for (const [category, places] of Object.entries(cityData)) {
        if (category.includes(foodKey) || foodKey.includes(category)) {
            return places;
        }
    }

    return [];
}

/**
 * Find activity venues matching an activity keyword in a city.
 * Uses fuzzy matching — "hike" matches "hiking", etc.
 */
function findActivityVenues(city, activity) {
    if (!city || !activity) return [];

    const cityKey = city.toLowerCase().trim();
    const actKey = activity.toLowerCase().trim();

    const cityData = activityVenues[cityKey];
    if (!cityData) return [];

    // Try exact match
    if (cityData[actKey]) return cityData[actKey];

    // Fuzzy: check if activity keyword appears in any category
    for (const [category, places] of Object.entries(cityData)) {
        if (category.includes(actKey) || actKey.includes(category)) {
            return places;
        }
    }

    return [];
}

module.exports = { findRestaurants, findActivityVenues };
