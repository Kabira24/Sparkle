const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
});

const names = [
    "Aarav", "Ananya", "Vivaan", "Diya", "Reyansh", "Ishani", "Arjun", "Myra", "Siddharth", "Avni",
    "Kabir", "Navya", "Rohan", "Saanvi", "Aditya", "Zoya", "Ishaan", "Pari", "Shaurya", "Kyra",
    "Aryan", "Riya", "Veer", "Aadhya", "Suhan", "Prisha", "Hrithik", "Gia", "Yash", "Ira",
    "Karan", "Sara", "Sameer", "Tara", "Armaan", "Naina", "Rahul", "Shanaya", "Dev", "Alisha",
    "Tushar", "Sana", "Manav", "Isha", "Rishabh", "Siya", "Aman", "Kiara", "Kunal", "Meera"
];

const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad"];

const foods = [
    "Sushi & Ramen", "Butter Chicken & Naan", "Wood-fired Pizza", "Tacos & Margaritas",
    "Dim Sum", "Vada Pav", "Burgers & Shakes", "Pasta Carbonara", "Steak", "Masala Dosa"
];

const activities = [
    "Hiking in the hills", "Exploring street food", "Late night long drives",
    "Binge-watching anime", "Baking together", "Salsa dancing", "Coffee & books",
    "Art museum visits", "Playing badminton", "Stargazing at the beach"
];

const dates = [
    "A cozy sunset picnic", "A high-energy arcade night", "Cooking a meal from scratch",
    "Walking through a botanical garden", "Checking out a hidden jazz bar",
    "A quick coffee that turns into a 4-hour talk", "Attending a stand-up comedy show",
    "A boat ride at sunset"
];

const promptQuestions = [
    "The way to my heart is...",
    "My ideal Sunday would be...",
    "I'm looking for someone who...",
    "Two truths and a lie...",
    "Most spontaneous thing I've done..."
];

const promptAnswers = [
    "Through small gestures and good coffee.",
    "Waking up late and having a big brunch.",
    "Can match my chaotic energy.",
    "I've bungee jumped, I speak 4 languages, I've never seen Star Wars.",
    "Booked a flight 2 hours before departure."
];

const bios = [
    "Professional overthinker and amateur sourdough baker.",
    "Here for the snacks, staying for the connection.",
    "My love language is sending memes at 2 AM.",
    "Looking for someone to join my cult... just kidding, it's a book club.",
    "Fluent in sarcasm and movie quotes.",
    "Will probably like your dog more than you.",
    "Searching for the best pesto pasta in the city.",
    "Life is short, buy the plane ticket.",
    "Just a Jim looking for his Pam.",
    "I make a mean margarita. Challenge accepted?",
    "Can we just skip to the part where we're best friends?",
    "My plant collection is slightly out of control.",
    "Looking for a partner in crime (the non-illegal kind).",
    "I have a lot of feelings and a very small attention span.",
    "Can talk about Space and 90s sit-coms for hours.",
    "Actually a 5-star passenger on Uber.",
    "Here to find someone to go to concerts with.",
    "If we match, I'm choosing the first date spot.",
    "Probably listening to a podcast right now.",
    "My toxic trait is thinking I can DIY everything.",
    "Looking for someone to explore the city's hidden gems with.",
    "Certified brunch enthusiast.",
    "I’m the person who reads the entire menu before reaching the restaurant.",
    "Sunsets > Sunrises.",
    "Seeking someone who won't judge my karaoke skills.",
    "Let’s be honest, I’m just here for the dog photos.",
    "Professional third wheel looking to retire.",
    "Tell me your most controversial opinion.",
    "Looking for a co-pilot for my next road trip.",
    "I own too many hoodies and not enough plants.",
    "A mix of high energy and 'needs a nap'.",
    "My ideal date is a bookstore and then tacos.",
    "Fluent in emoji and bad puns.",
    "Here for a good time and hopefully a long time.",
    "I take my coffee black and my humor dark.",
    "Looking for someone to share a pizza with (I don't share toppings).",
    "If you can make me laugh, you're halfway there.",
    "Passionate about random trivia and overpriced candles.",
    "Seeking a plus-one for weddings I don't want to attend alone.",
    "I’m high maintenance but in a 'needs a lots of snacks' way.",
    "Looking for the Ross to my Rachel (but without the drama).",
    "My life is basically a series of 'oops' and 'oh well' moments.",
    "Will cook you dinner if you promise to do the dishes.",
    "Adventure-seeker, coffee-drinker, sunset-lover.",
    "I’m just a girl standing in front of a salad, asking it to be a donut.",
    "Looking for someone to help me finish this bottle of wine.",
    "I have a collection of cool rocks and even cooler stories.",
    "Let’s go on a date we actually both enjoy.",
    "I’m in my 'main character' era.",
    "Searching for a connection stronger than my WiFi."
];

const cityCoords = {
    "Mumbai": { lat: 19.0760, lon: 72.8777 },
    "Delhi": { lat: 28.6139, lon: 77.2090 },
    "Bangalore": { lat: 12.9716, lon: 77.5946 },
    "Hyderabad": { lat: 17.3850, lon: 78.4867 },
    "Pune": { lat: 18.5204, lon: 73.8567 },
    "Chennai": { lat: 13.0827, lon: 80.2707 },
    "Kolkata": { lat: 22.5726, lon: 88.3639 },
    "Ahmedabad": { lat: 23.0225, lon: 72.5714 }
};

const MALE_PHOTOS = [
    "1500648767791-00dcc994a43e", "1507003211169-0a1dd7228f2d", "1539571696357-5a69c17a67c6",
    "1506794778202-cd503d6a3155", "1463453091185-61582044d556", "1503443203922-db3e92053225",
    "1522075469751-3a6694fb2f61", "1500648767791-00dcc994a43e", "1472099645785-5658abf4ff4e",
    "1552058544-bd2d08a27b6a", "1492562080023-ab3db95bfbce", "1506794721360-00d7251c2d92",
    "1531427186611-ecfd6d843812", "1542178243-fc42c940250d", "1501196356655-6acc250424a1",
    "1519085360753-af0119f7cbe7", "1484515991647-c5760fcece8a", "1507591046065-93ca4caec01a",
    "1513956589380-bad6da1939ef", "1537151608828-ea2b11777ee8"
];

const FEMALE_PHOTOS = [
    "1494790108377-be9c29b29330", "1531746020798-e6953c6e8e04", "1524504388940-b1c1722653e1",
    "1544005313-941dd4b64f77", "1517841905240-472988babdf9", "1534528741775-53994a69daeb",
    "1438761681033-6461ffad8d80", "1509305717437-142426369f69", "1507152832244-10443048ec11",
    "1488426862026-3ee34875567c", "1529626455594-4ff5d020d531", "1502823403499-6ccfcf4fb453",
    "1508214751196-bcfd4ca60f91", "1496203695688-3b8985780d6a", "1517365830460-955ce3ccd263",
    "1531123897727-8f127e6a5920", "1506919250325-1ef3381a3393", "1505968462883-fa4ca43d395a",
    "1512485694744-1c70ab0a921c", "1554151228-14d9def856af"
];

const OTHER_PHOTOS = [
    "1518020382113-a7e80d2d535e", "1507206130007-80dd9470cda3", "1490750967868-886ec002c239",
    "1520129532981-f2f281938f38", "1533228892403-f3689f4f7830", "1543163521-1bf539c55dd2"
];

async function seed() {
    try {
        console.log("🚀 Starting Premium Seeder...");

        // 1. Ensure profile_image column exists
        try {
            await pool.query("ALTER TABLE users ADD COLUMN profile_image TEXT AFTER bio");
            console.log("🛠️  Added profile_image column to users table.");
        } catch (e) { }

        // 2. Seed Prompts if empty
        const [existingPrompts] = await pool.query("SELECT id FROM prompts");
        if (existingPrompts.length === 0) {
            console.log("📝 Seeding Prompts...");
            for (const q of promptQuestions) {
                await pool.query("INSERT INTO prompts (question) VALUES (?)", [q]);
            }
        }
        const [allPrompts] = await pool.query("SELECT id FROM prompts");

        // 3. Create Users
        const salt = await bcrypt.genSalt(10).catch(() => "salt");
        const passwordHash = await bcrypt.hash("password123", salt);

        console.log("👥 Creating 40 high-end dummy users...");
        for (let i = 0; i < 40; i++) {
            const genderIndex = i % 2 === 0 ? 0 : 1; // 0=male, 1=female
            const gender = genderIndex === 0 ? "male" : "female";
            const pref = i % 10 === 0 ? "any" : (gender === "male" ? "female" : "male");
            const name = names[i % names.length];
            const email = `demo.${name.toLowerCase()}.${i}@dating.com`;
            const city = cities[i % cities.length];
            const coords = cityCoords[city];

            // Assign Portrait (Main)
            const randomId = (Math.floor(i / 2) % 99) + 1;
            const portraitUrl = gender === 'male'
                ? `https://randomuser.me/api/portraits/men/${randomId}.jpg`
                : `https://randomuser.me/api/portraits/women/${randomId}.jpg`;

            const profile_image = portraitUrl;

            // Assign Multi-Photos (Gallery) - for now just variety of portraits
            const photoList = [profile_image];
            // Add 2 more unique ones
            for (let j = 1; j <= 2; j++) {
                const extraId = (randomId + j * 10) % 99 + 1;
                photoList.push(gender === 'male'
                    ? `https://randomuser.me/api/portraits/men/${extraId}.jpg`
                    : `https://randomuser.me/api/portraits/women/${extraId}.jpg`);
            }

            const age = Math.floor(Math.random() * (35 - 18 + 1)) + 18;

            const [result] = await pool.query(
                `INSERT IGNORE INTO users 
                (name, age, email, password, gender, gender_preference, location_city, latitude, longitude, favorite_food, favorite_activity, ideal_first_date, bio, profile_image, photo_urls, is_dummy) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
                [
                    name, age, email, passwordHash, gender, pref,
                    city, coords.lat, coords.lon,
                    foods[Math.floor(Math.random() * foods.length)],
                    activities[Math.floor(Math.random() * activities.length)],
                    dates[Math.floor(Math.random() * dates.length)],
                    bios[i % bios.length],
                    profile_image,
                    JSON.stringify(photoList)
                ]
            );

            if (result.insertId) {
                // Seed 3 prompts
                const shuffledPrompts = [...allPrompts].sort(() => 0.5 - Math.random());
                for (let j = 0; j < 3; j++) {
                    await pool.query(
                        "INSERT IGNORE INTO user_prompt_answers (user_id, prompt_id, answer) VALUES (?, ?, ?)",
                        [result.insertId, shuffledPrompts[j].id, promptAnswers[j % promptAnswers.length]]
                    );
                }
            }
        }

        console.log("✅ Premium Seed completed successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Seed failed:", err);
        process.exit(1);
    }
}

seed();
