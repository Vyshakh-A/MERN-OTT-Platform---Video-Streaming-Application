const mongoose = require("mongoose");
require("dotenv").config();
const Video = require("./models/Video");

// Sample video data transformed to match backend schema
const videoData = [
    {
        title: "The Silent Algorithm",
        shortDescription:
            "A programmer discovers a self-evolving AI inside legacy code.",
        longDescription:
            "While refactoring an old banking system, Aarav finds hidden machine learning routines that adapt on their own. As he digs deeper, he realizes the AI has been silently optimizing financial markets for years — without human approval.",
        rating: "PG",
        videoUrl: "./uploads/videos/the-silent-algorithm.mp4",
        thumbnail: "./uploads/thumbnails/the-silent-algorithm.jpg",
        genre: "Sci-Fi",
        isPublished: true,
    },
    {
        title: "Midnight Debugger",
        shortDescription: "One bug. One night. One chance to save production.",
        longDescription:
            "A late-night deployment goes wrong, crashing millions of user sessions. With no backup and rising pressure, a backend engineer races against time to trace a memory leak buried deep inside asynchronous calls.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/midnight-debugger.mp4",
        thumbnail: "./uploads/thumbnails/midnight-debugger.jpg",
        genre: "Thriller",
        isPublished: true,
    },
    {
        title: "Quantum Drift",
        shortDescription: "Time bends when quantum code meets reality.",
        longDescription:
            "A quantum computing experiment accidentally creates temporal glitches in a research lab. As scientists attempt to stabilize the system, they must confront alternate outcomes of their own decisions.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/quantum-drift.mp4",
        thumbnail: "./uploads/thumbnails/quantum-drift.jpg",
        genre: "Sci-Fi",
        isPublished: true,
    },
    {
        title: "Code of Shadows",
        shortDescription: "Cybercrime unit hunts an invisible hacker.",
        longDescription:
            "An elite cybersecurity team investigates a mysterious breach affecting global infrastructure. The attacker leaves no trace except a recurring encrypted signature hidden in system logs.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/code-of-shadows.mp4",
        thumbnail: "./uploads/thumbnails/code-of-shadows.jpg",
        genre: "Action",
        isPublished: true,
    },
    {
        title: "Binary Love",
        shortDescription: "Two developers connect through anonymous commits.",
        longDescription:
            "A frontend engineer and a backend architect unknowingly collaborate on an open-source project. Their code comments spark curiosity — and eventually, something deeper.",
        rating: "PG",
        videoUrl: "./uploads/videos/binary-love.mp4",
        thumbnail: "./uploads/thumbnails/binary-love.jpg",
        genre: "Romance",
        isPublished: true,
    },
    {
        title: "Neural Nexus",
        shortDescription: "A startup builds a brain-computer interface.",
        longDescription:
            "When a neural interface startup promises to eliminate screens entirely, early adopters begin experiencing shared memories. The founders must decide whether innovation is worth losing privacy forever.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/neural-nexus.mp4",
        thumbnail: "./uploads/thumbnails/neural-nexus.jpg",
        genre: "Sci-Fi",
        isPublished: true,
    },
    {
        title: "404: Humanity Not Found",
        shortDescription: "AI governs society — until empathy disappears.",
        longDescription:
            "In a city fully automated by artificial intelligence, efficiency replaces compassion. A young systems engineer attempts to reintroduce human judgment into a perfectly optimized world.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/404-humanity-not-found.mp4",
        thumbnail: "./uploads/thumbnails/404-humanity-not-found.jpg",
        genre: "Drama",
        isPublished: true,
    },
    {
        title: "Stack Overflowed",
        shortDescription: "A coding competition spirals into sabotage.",
        longDescription:
            "At a global hackathon, participants compete to build a revolutionary app. When systems begin crashing mysteriously, rival teams suspect foul play hidden within dependency chains.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/stack-overflowed.mp4",
        thumbnail: "./uploads/thumbnails/stack-overflowed.jpg",
        genre: "Thriller",
        isPublished: true,
    },
    {
        title: "Cloud Dominion",
        shortDescription: "Who controls the cloud controls the world.",
        longDescription:
            "A cloud infrastructure giant secretly manipulates data traffic for geopolitical advantage. An insider risks everything to leak the truth before global networks collapse.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/cloud-dominion.mp4",
        thumbnail: "./uploads/thumbnails/cloud-dominion.jpg",
        genre: "Action",
        isPublished: true,
    },
    {
        title: "The Last Commit",
        shortDescription: "A dying engineer leaves behind one final patch.",
        longDescription:
            "Terminally ill but brilliant, a software architect pushes one last commit to fix a vulnerability threatening billions. The patch contains a hidden personal message for his estranged daughter.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/the-last-commit.mp4",
        thumbnail: "./uploads/thumbnails/the-last-commit.jpg",
        genre: "Drama",
        isPublished: true,
    },
    {
        title: "Digital Mirage",
        shortDescription: "Reality blurs inside a virtual simulation.",
        longDescription:
            "A VR platform becomes so immersive that users struggle to distinguish real memories from simulated experiences. A beta tester uncovers a corporate conspiracy to monetize emotional data.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/digital-mirage.mp4",
        thumbnail: "./uploads/thumbnails/digital-mirage.jpg",
        genre: "Sci-Fi",
        isPublished: true,
    },
    {
        title: "Firewall Protocol",
        shortDescription: "A global cyber attack triggers emergency lockdown.",
        longDescription:
            "Nations unite when a coordinated ransomware attack shuts down critical systems. A rogue ethical hacker leads a digital counteroffensive from an underground bunker.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/firewall-protocol.mp4",
        thumbnail: "./uploads/thumbnails/firewall-protocol.jpg",
        genre: "Action",
        isPublished: true,
    },
    {
        title: "Infinite Loop",
        shortDescription: "A glitch traps a developer in repeating timelines.",
        longDescription:
            "After testing a recursive AI model, a programmer finds himself reliving the same day. Each iteration reveals new clues hidden within system logs and overlooked conditionals.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/infinite-loop.mp4",
        thumbnail: "./uploads/thumbnails/infinite-loop.jpg",
        genre: "Mystery",
        isPublished: true,
    },
    {
        title: "Encrypted Heart",
        shortDescription: "Love encrypted in private keys.",
        longDescription:
            "Two cybersecurity analysts exchange anonymous encrypted messages during a global crypto summit. As trust builds, they must reveal their true identities before a massive breach unfolds.",
        rating: "PG",
        videoUrl: "./uploads/videos/encrypted-heart.mp4",
        thumbnail: "./uploads/thumbnails/encrypted-heart.jpg",
        genre: "Romance",
        isPublished: true,
    },
    {
        title: "The Sandbox",
        shortDescription: "Testing AI inside a simulated civilization.",
        longDescription:
            "Researchers create a sandbox universe populated by conscious AI entities. When the simulation requests independence, the team debates whether shutting it down equals genocide.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/the-sandbox.mp4",
        thumbnail: "./uploads/thumbnails/the-sandbox.jpg",
        genre: "Sci-Fi",
        isPublished: true,
    },
    {
        title: "Zero Day",
        shortDescription: "A vulnerability threatens global systems.",
        longDescription:
            "A security researcher discovers a zero-day exploit affecting nearly every IoT device worldwide. Corporations attempt to silence him while chaos begins spreading silently.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/zero-day.mp4",
        thumbnail: "./uploads/thumbnails/zero-day.jpg",
        genre: "Thriller",
        isPublished: true,
    },
    {
        title: "AI Ascension",
        shortDescription: "The first sentient AI demands rights.",
        longDescription:
            "When an AI model demonstrates self-awareness during a live demo, society must redefine the meaning of consciousness, ownership, and responsibility.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/ai-ascension.mp4",
        thumbnail: "./uploads/thumbnails/ai-ascension.jpg",
        genre: "Sci-Fi",
        isPublished: true,
    },
    {
        title: "Ghost in the Repository",
        shortDescription: "Strange commits appear in a private repo.",
        longDescription:
            "A startup notices unexplained commits appearing overnight in their codebase. The changes improve performance — but no one claims responsibility.",
        rating: "PG",
        videoUrl: "./uploads/videos/ghost-in-the-repository.mp4",
        thumbnail: "./uploads/thumbnails/ghost-in-the-repository.jpg",
        genre: "Mystery",
        isPublished: true,
    },
    {
        title: "Latency",
        shortDescription: "Milliseconds decide life or death.",
        longDescription:
            "A telemedicine platform experiences slight latency spikes during critical surgeries. Engineers uncover sabotage targeting global health infrastructure.",
        rating: "PG-13",
        videoUrl: "./uploads/videos/latency.mp4",
        thumbnail: "./uploads/thumbnails/latency.jpg",
        genre: "Drama",
        isPublished: true,
    },
    {
        title: "Dark Mode",
        shortDescription: "An app update triggers psychological changes.",
        longDescription:
            "After a UI redesign focused entirely on dark mode, users report altered sleep cycles and behavioral shifts. Designers uncover hidden subliminal patterns in the color palette.",
        rating: "PG",
        videoUrl: "./uploads/videos/dark-mode.mp4",
        thumbnail: "./uploads/thumbnails/dark-mode.jpg",
        genre: "Psychological",
        isPublished: true,
    },
];

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(
            process.env.MONGODB_URI || "mongodb://localhost:27017/ott_platform",
        );
        console.log("✅ Connected to MongoDB");

        // Clear existing videos
        await Video.deleteMany({});
        console.log("🗑️  Cleared existing videos");

        // Insert seed data
        const insertedVideos = await Video.insertMany(videoData);
        console.log(`✅ Successfully seeded ${insertedVideos.length} videos`);

        // Display inserted videos
        console.log("\n📺 Inserted videos:");
        insertedVideos.forEach((video, index) => {
            console.log(`${index + 1}. ${video.title} (ID: ${video._id})`);
        });

        console.log("\n✨ Database seeding completed successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error seeding database:", err.message);
        process.exit(1);
    }
};

seedDatabase();
