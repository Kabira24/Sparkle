// ============================================================
// Enriched Places Data for Seeding
// ============================================================

const restaurants = {
    mumbai: {
        pizza: [
            { name: "Gustoso Pizza Bar", rating: 4.7, address: "Bandra West, Mumbai", image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80" },
            { name: "1441 Pizzeria", rating: 4.6, address: "BKC, Mumbai", image_url: "https://images.unsplash.com/photo-1574129621100-3051469e354a?w=800&q=80" },
            { name: "Joey's Pizza", rating: 4.5, address: "Andheri West, Mumbai", image_url: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&q=80" }
        ],
        sushi: [
            { name: "Yuuka", rating: 4.8, address: "The St. Regis, Mumbai", image_url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80" },
            { name: "Kofuku", rating: 4.6, address: "Bandra West, Mumbai", image_url: "https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=800&q=80" },
            { name: "Izumi", rating: 4.5, address: "Bandra West, Mumbai", image_url: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&q=80" }
        ],
        chinese: [
            { name: "Hakkasan", rating: 4.7, address: "Bandra West, Mumbai", image_url: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80" },
            { name: "Yauatcha", rating: 4.6, address: "BKC, Mumbai", image_url: "https://images.unsplash.com/photo-1563245332-6228303d8f89?w=800&q=80" },
            { name: "Mainland China", rating: 4.5, address: "Andheri West, Mumbai", image_url: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&q=80" }
        ]
    },
    delhi: {
        pizza: [
            { name: "Oggy's Pizza", rating: 4.6, address: "Hudson Lane, Delhi", image_url: "https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?w=800&q=80" },
            { name: "Amici Café", rating: 4.5, address: "Khan Market, Delhi", image_url: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&q=80" },
            { name: "The Pizza Bakery", rating: 4.7, address: "Aerocity, Delhi", image_url: "https://images.unsplash.com/photo-1511690656152-44346ca07920?w=800&q=80" }
        ],
        sushi: [
            { name: "Megu", rating: 4.8, address: "The Leela Palace, Delhi", image_url: "https://images.unsplash.com/photo-1559467144-045588a4c07c?w=800&q=80" },
            { name: "Sakura", rating: 4.6, address: "Metropolitan Hotel, Delhi", image_url: "https://images.unsplash.com/photo-1558985250-27a406df65e4?w=800&q=80" },
            { name: "Sushi Junction", rating: 4.5, address: "GK-2, Delhi", image_url: "https://images.unsplash.com/photo-1563612116625-3012372fccce?w=800&q=80" }
        ]
    }
};

const activityVenues = {
    mumbai: {
        gaming: [
            { name: "Smaaash", rating: 4.5, address: "Lower Parel, Mumbai", image_url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80" },
            { name: "SuperSonic Arena", rating: 4.6, address: "Powai, Mumbai", image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80" }
        ],
        cycling: [
            { name: "Marine Drive", rating: 4.8, address: "South Mumbai", image_url: "https://images.unsplash.com/photo-1471506480208-8a93a68ef3bd?w=800&q=80" },
            { name: "Aarey Colony", rating: 4.6, address: "Goregaon, Mumbai", image_url: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80" }
        ]
    },
    delhi: {
        hiking: [
            { name: "Aravalli Biodiversity Park", rating: 4.6, address: "Vasant Kunj, Delhi", image_url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80" },
            { name: "Asola Bhatti Sanctuary", rating: 4.5, address: "South Delhi", image_url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80" }
        ]
    }
};

module.exports = { restaurants, activityVenues };
