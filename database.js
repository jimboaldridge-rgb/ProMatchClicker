const DB_NAME = "ProMatchClickerDB";
const DB_VERSION = 1;

let fishingDB = null;

function openFishingDB() {
    return new Promise((resolve, reject) => {

        const request = indexedDB.open(
            DB_NAME,
            DB_VERSION
        );

        request.onupgradeneeded = event => {

            const db = event.target.result;

            if (!db.objectStoreNames.contains("matches")) {
                db.createObjectStore("matches", {
                    keyPath: "matchId"
                });
            }

            if (!db.objectStoreNames.contains("settings")) {
                db.createObjectStore("settings", {
                    keyPath: "key"
                });
            }

            if (!db.objectStoreNames.contains("exportQueue")) {
                db.createObjectStore("exportQueue", {
                    keyPath: "matchId"
                });
            }
        };

        request.onsuccess = event => {
            fishingDB = event.target.result;
            console.log("Fishing database ready");
            resolve(fishingDB);
        };

        request.onerror = () => {
            console.error(
                "Database error:",
                request.error
            );

            reject(request.error);
        };
    });
}
async function updateDatabaseStatus() {

    const indicator =
        document.getElementById("database-status");

    if (!indicator) return;

    try {

        const matches = await getAllMatchesFromDB();

        const count = matches.length;

        indicator.textContent =
            "🟢 Database ready — " +
            count +
            (count === 1
                ? " match stored"
                : " matches stored");

        indicator.style.color = "#4ade80";

    } catch (error) {

        indicator.textContent =
            "🔴 Database unavailable";

        indicator.style.color = "#ef4444";

        console.error("Database status error:", error);
    }
}
