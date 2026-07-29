import mysql from 'mysql';
import config from './config.js';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import bodyParser from 'body-parser';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

app.use(express.static(path.join(__dirname, "client/build")));

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
}));

// MySQL connection
const db = mysql.createConnection({
    host: config.host,
    user: config.user,
    password: config.password,
    database: config.database
});

// Connect to MySQL
db.connect(err => {
    if (err) {
        console.error("DB connection error:", err);
    } else {
        console.log("Connected to MySQL");
    }
});

// ===== AUTHENTICATION ENDPOINTS =====

// GET /api/auth/health - Check database connectivity
app.get("/api/auth/health", (req, res) => {
    db.query("SELECT 1", (err) => {
        if (err) {
            console.error("Database health check failed:", err);
            return res.status(500).json({ success: false, error: "Database connection failed" });
        }
        res.json({ success: true, message: "Database connection OK" });
    });
});

// POST /api/auth/register - Save user to database after Firebase registration
app.post("/api/auth/register", (req, res) => {
    const { firebase_uid, email } = req.body;

    console.log("Registration request:", { firebase_uid, email });

    if (!firebase_uid || !email) {
        return res.status(400).json({ success: false, error: "Firebase UID and email are required." });
    }

    const query = `
        INSERT INTO users (firebase_uid, email)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
            updated_at = CURRENT_TIMESTAMP
    `;

    db.query(query, [firebase_uid, email], (err, result) => {
        if (err) {
            console.error("DB error during registration:", err);
            return res.status(500).json({ success: false, error: err.message || "Error saving user to database." });
        }
        console.log("User registered successfully:", { firebase_uid, email, user_id: result.insertId });
        res.json({ success: true, message: "User registered successfully", user_id: result.insertId });
    });
});

// POST /api/auth/login - Retrieve user from database
app.post("/api/auth/login", (req, res) => {
    const { firebase_uid } = req.body;

    if (!firebase_uid) {
        return res.status(400).json({ success: false, error: "Firebase UID is required." });
    }

    const query = `
        SELECT id, firebase_uid, email, created_at
        FROM users
        WHERE firebase_uid = ?
    `;

    db.query(query, [firebase_uid], (err, results) => {
        if (err) {
            console.error("DB error during login:", err);
            return res.status(500).json({ success: false, error: "Error retrieving user from database." });
        }

        if (results.length === 0) {
            return res.status(404).json({ success: false, error: "User not found." });
        }

        res.json({ success: true, user: results[0] });
    });
});

// ===== END AUTHENTICATION ENDPOINTS =====

// POST /api/preferences
app.post("/api/preferences", (req, res) => {
    const { user_id, preference_list } = req.body;
    console.log("Request body:", req.body);

    const prefString = JSON.stringify(preference_list);

    const query = `
        INSERT INTO preferences (user_id, preference_list)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
            preference_list = VALUES(preference_list)
    `;

    db.query(query, [user_id, prefString], (err, result) => {
        if (err) {
            console.error("DB error:", err);
            return res.status(500).json({ success: false, error: "Error sending preference data to db." });
        }
        res.json({ success: true, result });
    });
});

// POST /api/vibes
app.post("/api/vibes", (req, res) => {
    const { user_id, selected_vibe } = req.body;
    console.log("Request body:", req.body);

    const vibeValue = Array.isArray(selected_vibe)
        ? JSON.stringify(selected_vibe)
        : selected_vibe;

    const query = `
        INSERT INTO vibes (user_id, selected_vibe)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
            selected_vibe = VALUES(selected_vibe)
    `;

    db.query(query, [user_id, vibeValue], (err, result) => {
        if (err) {
            console.error("DB error:", err);
            return res.status(500).json({ success: false, error: "Error sending vibe data to db." });
        }
        res.json({ success: true, result });
    });
});

// GET /api/cities
app.get("/api/cities", (req, res) => {
    const query = `
        SELECT DISTINCT city
        FROM pois
        WHERE city IS NOT NULL AND city != ''
        ORDER BY city ASC
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error("DB error fetching cities:", err);
            return res.status(500).json({ success: false, error: "Error fetching cities." });
        }

        const cities = results.map(row => row.city);
        res.json({ success: true, cities });
    });
});

// POST /api/itineraries - create a new itinerary
app.post("/api/itineraries", (req, res) => {
    const {
        user_id,
        name,
        city,
        start_address,
        start_lat,
        start_lng,
        end_address,
        end_lat,
        end_lng,
        selected_pois
    } = req.body;

    if (!user_id || !name || !start_address || start_lat == null || start_lng == null || !city) {
        return res.status(400).json({ success: false, error: "Missing required fields." });
    }

    const poisJson = JSON.stringify(selected_pois || []);
    const insertItinerary = `
        INSERT INTO itineraries
        (user_id, name, city, start_address, start_lat, start_lng, end_address, end_lat, end_lng, selected_pois)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        insertItinerary,
        [user_id, name, city, start_address, start_lat, start_lng, end_address || null, end_lat || null, end_lng || null, poisJson],
        (err, result) => {
            if (err) {
                console.error("DB error inserting itinerary:", err);
                return res.status(500).json({ success: false, error: "Error creating itinerary." });
            }

            res.json({ success: true, itinerary_id: result.insertId });
        }
    );
});

// GET /api/itineraries/:user_id - get all itineraries for a user
app.get("/api/itineraries/:user_id", (req, res) => {
    const { user_id } = req.params;

    db.query("SELECT * FROM itineraries WHERE user_id = ? ORDER BY created_at DESC", [user_id], (err, rows) => {
        if (err) {
            console.error("DB error fetching itineraries:", err);
            return res.status(500).json({ error: "Error fetching itineraries." });
        }

        const itineraries = rows.map(row => {
            let selected_pois = row.selected_pois;
            if (typeof selected_pois === "string") {
                try { selected_pois = JSON.parse(selected_pois); } catch (_) { selected_pois = []; }
            }
            return { ...row, selected_pois: selected_pois || [] };
        });

        const allPoiIds = [...new Set(
            itineraries.flatMap(it => (it.selected_pois || []).map(p => p.poi_id))
        )].filter(Boolean);

        if (allPoiIds.length === 0) {
            return res.json(itineraries.map(it => ({ ...it, pois: [] })));
        }

        const placeholders = allPoiIds.map(() => "?").join(",");
        db.query(`SELECT * FROM pois WHERE id IN (${placeholders})`, allPoiIds, (err2, poiRows) => {
            if (err2) {
                console.error("DB error fetching POIs:", err2);
                return res.json(itineraries.map(it => ({ ...it, pois: [] })));
            }

            const poiMap = {};
            poiRows.forEach(p => { poiMap[p.id] = p; });

            const result = itineraries.map(it => ({
                ...it,
                pois: (it.selected_pois || []).map(sp => poiMap[sp.poi_id]).filter(Boolean),
            }));

            res.json(result);
        });
    });
});

// PUT /api/itineraries/:id - update an existing itinerary
app.put("/api/itineraries/:id", (req, res) => {
    const { id } = req.params;
    const {
        name,
        city,
        start_address,
        start_lat,
        start_lng,
        end_address,
        end_lat,
        end_lng,
        selected_pois
    } = req.body;

    const poisJson = JSON.stringify(selected_pois || []);
    const query = `
        UPDATE itineraries
        SET name=?, city=?, start_address=?, start_lat=?, start_lng=?, end_address=?, end_lat=?, end_lng=?, selected_pois=?
        WHERE id=?
    `;

    db.query(
        query,
        [name, city, start_address, start_lat, start_lng, end_address || null, end_lat || null, end_lng || null, poisJson, id],
        (err) => {
            if (err) {
                console.error("DB error updating itinerary:", err);
                return res.status(500).json({ success: false, error: "Error updating itinerary." });
            }
            res.json({ success: true });
        }
    );
});

// DELETE /api/itineraries/:id - delete an itinerary
app.delete("/api/itineraries/:id", (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM itineraries WHERE id=?", [id], (err) => {
        if (err) {
            console.error("DB error deleting itinerary:", err);
            return res.status(500).json({ success: false, error: "Error deleting itinerary." });
        }
        res.json({ success: true });
    });
});

// GET /api/pois
app.get("/api/pois", (req, res) => {
    try {
        const { category, categories, city, max_duration, search } = req.query;
        let conditions = [];
        let params = [];

        if (search) {
            conditions.push("(name LIKE ? OR city LIKE ?)");
            params.push(`%${search}%`, `%${search}%`);
        } else {
            if (category) {
                conditions.push("category = ?");
                params.push(category);
            } else if (categories) {
                const cats = categories.split(",").map(c => c.trim());
                conditions.push(`category IN (${cats.map(() => "?").join(",")})`);
                params.push(...cats);
            }
            if (city) {
                conditions.push("city = ?");
                params.push(city);
            }
            if (max_duration) {
                conditions.push("visitDuration <= ?");
                params.push(parseFloat(max_duration));
            }
        }

        const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
        const limit = search ? "LIMIT 5" : "";
        const query = `SELECT * FROM pois ${where} ${limit}`.trim();

        db.query(query, params, (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return res.status(500).json({ error: "Database error." });
            }
            res.json(results);
        });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});

// GET /api/pois/nearby
app.get("/api/pois/nearby", (req, res) => {
    try {
        const { lat, lng, radius_km, categories, max_duration } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({ error: "lat and lng are required." });
        }

        const radius = parseFloat(radius_km) || 50;
        let conditions = [];
        let params = [parseFloat(lat), parseFloat(lng), parseFloat(lat), radius];

        if (categories) {
            const cats = categories.split(",").map(c => c.trim());
            conditions.push(`category IN (${cats.map(() => "?").join(",")})`);
            params.push(...cats);
        }
        if (max_duration) {
            conditions.push("visitDuration <= ?");
            params.push(parseFloat(max_duration));
        }

        const having = conditions.length ? `AND ${conditions.join(" AND ")}` : "";
        const query = `
            SELECT *,
                (6371 * ACOS(GREATEST(-1.0, LEAST(1.0,
                    COS(RADIANS(?)) * COS(RADIANS(lat)) *
                    COS(RADIANS(lng) - RADIANS(?)) +
                    SIN(RADIANS(?)) * SIN(RADIANS(lat))
                )))) AS distance_km
            FROM pois
            HAVING distance_km <= ? ${having}
            ORDER BY distance_km ASC
        `;

        db.query(query, params, (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return res.status(500).json({ error: "Database error." });
            }
            res.json(results);
        });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});

// GET /api/pois/:id
app.get("/api/pois/:id", (req, res) => {
    try {
        const { id } = req.params;
        db.query("SELECT * FROM pois WHERE id = ?", [id], (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return res.status(500).json({ error: "Database error." });
            }
            if (results.length === 0) {
                return res.status(404).json({ error: "POI not found." });
            }
            res.json(results[0]);
        });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});

// POST /api/pois/along-route
app.post("/api/pois/along-route", (req, res) => {
    try {
        const { route_coords, max_detour_minutes, categories, excluded_ids } = req.body;

        if (!route_coords || !Array.isArray(route_coords) || route_coords.length === 0) {
            return res.status(400).json({ error: "route_coords is required." });
        }

        const maxDetour = parseFloat(max_detour_minutes) || 30;
        const corridorKm = (maxDetour / 2 / 60) * 60;

        const sampled = route_coords.filter((_, i) => i % 10 === 0);
        if (sampled.length === 0) sampled.push(route_coords[0]);
        const lastCoord = route_coords[route_coords.length - 1];
        if (sampled[sampled.length - 1] !== lastCoord) sampled.push(lastCoord);

        const distanceClauses = sampled.map(() =>
            `(6371 * ACOS(GREATEST(-1.0, LEAST(1.0, COS(RADIANS(?)) * COS(RADIANS(lat)) * COS(RADIANS(lng) - RADIANS(?)) + SIN(RADIANS(?)) * SIN(RADIANS(lat))))))`
        ).join(", ");

        const minDistExpr = `LEAST(${distanceClauses})`;

        let params = [];
        sampled.forEach(([lng, lat]) => params.push(lat, lng, lat));
        sampled.forEach(([lng, lat]) => params.push(lat, lng, lat));

        let extraConditions = [];
        if (categories && categories.length > 0) {
            extraConditions.push(`category IN (${categories.map(() => "?").join(",")})`);
            params.push(...categories);
        }
        if (excluded_ids && excluded_ids.length > 0) {
            extraConditions.push(`id NOT IN (${excluded_ids.map(() => "?").join(",")})`);
            params.push(...excluded_ids);
        }

        const extraWhere = extraConditions.length ? `WHERE ${extraConditions.join(" AND ")}` : "";

        const query = `
            SELECT *,
                ${minDistExpr} AS nearest_km,
                (${minDistExpr} * 2 / 60 * 60) AS detour_minutes
            FROM pois
            ${extraWhere}
            HAVING nearest_km <= ?
                AND (detour_minutes + IFNULL(visitDuration, 0) * 60) <= ?
            ORDER BY (detour_minutes + IFNULL(visitDuration, 0) * 60) ASC
        `;

        params.push(corridorKm, maxDetour);

        db.query(query, params, (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return res.status(500).json({ error: "Database error." });
            }
            res.json(results);
        });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});

// GET /api/preferences/:user_id
app.get("/api/preferences/:user_id", (req, res) => {
    try {
        const { user_id } = req.params;
        db.query("SELECT preference_list FROM preferences WHERE user_id = ?", [user_id], (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return res.status(500).json({ error: "Database error." });
            }
            if (results.length === 0) {
                return res.status(404).json({ error: "Preferences not found." });
            }
            let preference_list = results[0].preference_list;
            if (typeof preference_list === "string") {
                try { preference_list = JSON.parse(preference_list); } catch (_) {}
            }
            res.json({ user_id, preference_list });
        });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});

// GET /api/vibes/:user_id
app.get("/api/vibes/:user_id", (req, res) => {
    try {
        const { user_id } = req.params;
        db.query("SELECT selected_vibe FROM vibes WHERE user_id = ?", [user_id], (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return res.status(500).json({ error: "Database error." });
            }
            if (results.length === 0) {
                return res.status(404).json({ error: "Vibe not found." });
            }
            let selected_vibe = results[0].selected_vibe;
            if (typeof selected_vibe === "string") {
                try { selected_vibe = JSON.parse(selected_vibe); } catch (_) {
                    selected_vibe = selected_vibe ? [selected_vibe] : [];
                }
            }
            if (!Array.isArray(selected_vibe)) selected_vibe = [];
            res.json({ user_id, selected_vibe });
        });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});

// GET API for reviews+ratings of a POI
app.get("/api/pois/:poi_id/reviews", (req, res) => {
  const { poi_id } = req.params;
  db.query("SELECT reviews, rating FROM pois WHERE id = ?", [poi_id], (err, results) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (results.length === 0) return res.status(404).json({ success: false, error: "POI not found." });

    let reviews = results[0].reviews;
    if (typeof reviews === "string") {
      try { reviews = JSON.parse(reviews); } catch (_) { reviews = []; }
    }
    reviews = reviews || [];

    res.json({ success: true, reviews, rating: results[0].rating });
  });
});

// POST API for reviews+ratings of a POI
app.post("/api/pois/:poi_id/reviews", (req, res) => {
  const { poi_id } = req.params;
  const { firebase_uid, rating, comment } = req.body;

  if (!firebase_uid || !rating) {
    return res.status(400).json({ success: false, error: "Missing required fields." });
  }

  db.query("SELECT id, username, email FROM users WHERE firebase_uid = ?", [firebase_uid], (err, users) => {
    if (err || users.length === 0) {
      return res.status(400).json({ success: false, error: "User not found." });
    }
    const user = users[0];

    db.query("SELECT reviews FROM pois WHERE id = ?", [poi_id], (err2, pois) => {
      if (err2 || pois.length === 0) {
        return res.status(404).json({ success: false, error: "POI not found." });
      }

      let existingReviews = pois[0].reviews;
      if (typeof existingReviews === "string") {
        try { existingReviews = JSON.parse(existingReviews); } catch (_) { existingReviews = []; }
      }
      existingReviews = existingReviews || [];

      const newReview = {
        user_id: user.id,
        username: user.username || user.email,
        rating: Number(rating),
        comment: comment || "",
        created_at: new Date().toISOString(),
      };

      const updatedReviews = [...existingReviews, newReview];

      // Recalculate average rating from all reviews
      const avgRating = (
        updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length
      ).toFixed(1);

      db.query(
        "UPDATE pois SET reviews = ?, rating = ? WHERE id = ?",
        [JSON.stringify(updatedReviews), avgRating, poi_id],
        (err3) => {
          if (err3) return res.status(500).json({ success: false, error: err3.message });
          res.json({ success: true, reviews: updatedReviews, newRating: avgRating });
        }
      );
    });
  });
});
// POST /api/trips - create a new trip
app.post("/api/trips", (req, res) => {
    const { user_id, title, stops } = req.body;
    if (!user_id || !title || !Array.isArray(stops)) {
        return res.status(400).json({ success: false, error: "Missing required fields." });
    }

    db.query("INSERT INTO trips (user_id, title) VALUES (?, ?)", [user_id, title], (err, result) => {
        if (err) {
            console.error("DB error inserting trip:", err);
            return res.status(500).json({ success: false, error: "Error creating trip." });
        }
        const trip_id = result.insertId;
        if (stops.length === 0) {
            return res.json({ success: true, trip_id });
        }
        const values = stops.map(s => [
            trip_id,
            s.poiId || null,
            s.stop_order,
            JSON.stringify({ displayName: s.displayName, lng: s.lng, lat: s.lat, type: s.type })
        ]);
        const placeholders = values.map(() => "(?, ?, ?, ?)").join(", ");
        const flat = values.flat();
        db.query(
            `INSERT INTO trip_pois (trip_id, poi_id, visit_order, notes) VALUES ${placeholders}`,
            flat,
            (err2) => {
                if (err2) {
                    console.error("DB error inserting trip_pois:", err2);
                    return res.status(500).json({ success: false, error: "Error saving trip stops." });
                }
                res.json({ success: true, trip_id });
            }
        );
    });
});

// GET /api/trips/:user_id - get all trips for a user
app.get("/api/trips/:user_id", (req, res) => {
    const { user_id } = req.params;
    db.query("SELECT * FROM trips WHERE user_id = ? ORDER BY created_at DESC", [user_id], (err, trips) => {
        if (err) {
            console.error("DB error fetching trips:", err);
            return res.status(500).json({ error: "Error fetching trips." });
        }
        if (trips.length === 0) return res.json([]);

        const tripIds = trips.map(t => t.id);
        const placeholders = tripIds.map(() => "?").join(",");
        db.query(
            `SELECT * FROM trip_pois WHERE trip_id IN (${placeholders}) ORDER BY visit_order ASC`,
            tripIds,
            (err2, tripPois) => {
                if (err2) {
                    console.error("DB error fetching trip_pois:", err2);
                    return res.json(trips.map(t => ({ ...t, stops: [] })));
                }

                // Collect non-null poi_ids for a bulk fetch
                const poiIds = [...new Set(tripPois.filter(r => r.poi_id).map(r => r.poi_id))];
                const fetchPois = (callback) => {
                    if (poiIds.length === 0) return callback({});
                    const ph = poiIds.map(() => "?").join(",");
                    db.query(`SELECT * FROM pois WHERE id IN (${ph})`, poiIds, (err3, poiRows) => {
                        if (err3) return callback({});
                        const map = {};
                        poiRows.forEach(p => { map[p.id] = p; });
                        callback(map);
                    });
                };

                fetchPois((poiMap) => {
                    // Group trip_pois by trip_id
                    const stopsByTrip = {};
                    tripPois.forEach(row => {
                        if (!stopsByTrip[row.trip_id]) stopsByTrip[row.trip_id] = [];
                        let parsed = {};
                        try { parsed = JSON.parse(row.notes || "{}"); } catch (_) {}
                        stopsByTrip[row.trip_id].push({
                            displayName: parsed.displayName || "",
                            lng: parsed.lng || null,
                            lat: parsed.lat || null,
                            type: parsed.type || "address",
                            poiId: row.poi_id || null,
                            stop_order: row.visit_order,
                        });
                    });

                    const result = trips.map(t => ({
                        ...t,
                        stops: stopsByTrip[t.id] || [],
                    }));
                    res.json(result);
                });
            }
        );
    });
});

// PUT /api/trips/:id - overwrite an existing trip
app.put("/api/trips/:id", (req, res) => {
    const { id } = req.params;
    const { title, stops } = req.body;
    if (!title || !Array.isArray(stops)) {
        return res.status(400).json({ success: false, error: "Missing required fields." });
    }

    db.query("UPDATE trips SET title=?, updated_at=NOW() WHERE id=?", [title, id], (err) => {
        if (err) {
            console.error("DB error updating trip:", err);
            return res.status(500).json({ success: false, error: "Error updating trip." });
        }
        db.query("DELETE FROM trip_pois WHERE trip_id=?", [id], (err2) => {
            if (err2) {
                console.error("DB error deleting trip_pois:", err2);
                return res.status(500).json({ success: false, error: "Error clearing trip stops." });
            }
            if (stops.length === 0) return res.json({ success: true });
            const values = stops.map(s => [
                id,
                s.poiId || null,
                s.stop_order,
                JSON.stringify({ displayName: s.displayName, lng: s.lng, lat: s.lat, type: s.type })
            ]);
            const placeholders = values.map(() => "(?, ?, ?, ?)").join(", ");
            const flat = values.flat();
            db.query(
                `INSERT INTO trip_pois (trip_id, poi_id, visit_order, notes) VALUES ${placeholders}`,
                flat,
                (err3) => {
                    if (err3) {
                        console.error("DB error re-inserting trip_pois:", err3);
                        return res.status(500).json({ success: false, error: "Error saving trip stops." });
                    }
                    res.json({ success: true });
                }
            );
        });
    });
});

// DELETE /api/trips/:id - delete a trip
app.delete("/api/trips/:id", (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM trip_pois WHERE trip_id=?", [id], (err) => {
        if (err) {
            console.error("DB error deleting trip_pois:", err);
            return res.status(500).json({ success: false, error: "Error deleting trip stops." });
        }
        db.query("DELETE FROM trips WHERE id=?", [id], (err2) => {
            if (err2) {
                console.error("DB error deleting trip:", err2);
                return res.status(500).json({ success: false, error: "Error deleting trip." });
            }
            res.json({ success: true });
        });
    });
});

app.listen(port, () => console.log(`Listening on port ${port}`));